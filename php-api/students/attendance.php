<?php
/**
 * Student Attendance Endpoint
 * Place this file in: https://biakw.com/app/api/students/attendance.php
 */

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../utils/Response.php';
require_once __DIR__ . '/../middleware/auth.php';

header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    Response::error('Method not allowed', 405);
}

try {
    $auth = AuthMiddleware::authenticate();
    
    $course_id = $_GET['course_id'] ?? null;
    $batch_id = $_GET['batch_id'] ?? null;
    $start_date = $_GET['start_date'] ?? null;
    $end_date = $_GET['end_date'] ?? null;
    
    $database = new Database();
    $db = $database->getConnection();
    
    $query = "SELECT 
                a.id, a.attendance_date, a.status, a.notes,
                c.course_name, c.course_code,
                b.batch_name
              FROM attendance a
              INNER JOIN courses c ON a.course_id = c.id
              LEFT JOIN batches b ON a.batch_id = b.id
              WHERE a.student_id = :user_id";
    
    if ($course_id) {
        $query .= " AND a.course_id = :course_id";
    }
    
    if ($batch_id) {
        $query .= " AND a.batch_id = :batch_id";
    }
    
    if ($start_date) {
        $query .= " AND a.attendance_date >= :start_date";
    }
    
    if ($end_date) {
        $query .= " AND a.attendance_date <= :end_date";
    }
    
    $query .= " ORDER BY a.attendance_date DESC";
    
    $stmt = $db->prepare($query);
    $stmt->bindParam(':user_id', $auth['user_id']);
    
    if ($course_id) {
        $stmt->bindParam(':course_id', $course_id);
    }
    
    if ($batch_id) {
        $stmt->bindParam(':batch_id', $batch_id);
    }
    
    if ($start_date) {
        $stmt->bindParam(':start_date', $start_date);
    }
    
    if ($end_date) {
        $stmt->bindParam(':end_date', $end_date);
    }
    
    $stmt->execute();
    $attendance = $stmt->fetchAll();
    
    $stats_query = "SELECT 
                      COUNT(*) as total,
                      SUM(CASE WHEN status = 'Present' THEN 1 ELSE 0 END) as present,
                      SUM(CASE WHEN status = 'Absent' THEN 1 ELSE 0 END) as absent,
                      SUM(CASE WHEN status = 'Late' THEN 1 ELSE 0 END) as late,
                      SUM(CASE WHEN status = 'Excused' THEN 1 ELSE 0 END) as excused
                    FROM attendance
                    WHERE student_id = :user_id";
    
    if ($course_id) {
        $stats_query .= " AND course_id = :course_id";
    }
    
    if ($batch_id) {
        $stats_query .= " AND batch_id = :batch_id";
    }
    
    $stats_stmt = $db->prepare($stats_query);
    $stats_stmt->bindParam(':user_id', $auth['user_id']);
    
    if ($course_id) {
        $stats_stmt->bindParam(':course_id', $course_id);
    }
    
    if ($batch_id) {
        $stats_stmt->bindParam(':batch_id', $batch_id);
    }
    
    $stats_stmt->execute();
    $stats = $stats_stmt->fetch();
    
    $attendance_percentage = 0;
    if ($stats['total'] > 0) {
        $attendance_percentage = round(($stats['present'] / $stats['total']) * 100, 2);
    }
    
    Response::success([
        'attendance' => $attendance,
        'statistics' => [
            'total' => (int)$stats['total'],
            'present' => (int)$stats['present'],
            'absent' => (int)$stats['absent'],
            'late' => (int)$stats['late'],
            'excused' => (int)$stats['excused'],
            'percentage' => $attendance_percentage
        ]
    ], 'Attendance retrieved successfully');
    
} catch (Exception $e) {
    error_log("Attendance error: " . $e->getMessage());
    Response::error('Failed to retrieve attendance', 500);
}
