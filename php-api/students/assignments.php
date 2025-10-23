<?php
/**
 * Student Assignments Endpoint
 * Place this file in: https://biakw.com/app/api/students/assignments.php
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
    
    $batch_id = $_GET['batch_id'] ?? null;
    $status = $_GET['status'] ?? null;
    
    $database = new Database();
    $db = $database->getConnection();
    
    $student_query = "SELECT sce.batch_id 
                      FROM student_course_enrollment sce
                      INNER JOIN students s ON sce.student_id = s.id
                      WHERE s.user_id = :user_id";
    
    if ($batch_id) {
        $student_query .= " AND sce.batch_id = :batch_id";
    }
    
    $student_stmt = $db->prepare($student_query);
    $student_stmt->bindParam(':user_id', $auth['user_id']);
    
    if ($batch_id) {
        $student_stmt->bindParam(':batch_id', $batch_id);
    }
    
    $student_stmt->execute();
    $enrolled_batches = $student_stmt->fetchAll(PDO::FETCH_COLUMN);
    
    if (empty($enrolled_batches)) {
        Response::success([], 'No assignments found');
    }
    
    $placeholders = str_repeat('?,', count($enrolled_batches) - 1) . '?';
    
    $query = "SELECT 
                sa.id, sa.title, sa.description, sa.due_date, sa.total_points,
                sa.assignment_file_path,
                b.batch_name,
                cs.subject_name,
                sas.id as submission_id,
                sas.submission_status,
                sas.submitted_at,
                sas.grade,
                sas.feedback,
                sas.graded_at,
                CASE 
                    WHEN sas.id IS NULL THEN 'Not Submitted'
                    ELSE sas.submission_status
                END as status
              FROM student_assignments sa
              INNER JOIN batches b ON sa.batch_id = b.id
              LEFT JOIN course_subjects cs ON sa.course_subject_id = cs.id
              LEFT JOIN student_assignments_submit sas ON sa.id = sas.assignment_id 
                AND sas.student_user_id = :user_id
              WHERE sa.batch_id IN ($placeholders)";
    
    if ($status) {
        if ($status === 'Not Submitted') {
            $query .= " AND sas.id IS NULL";
        } else {
            $query .= " AND sas.submission_status = :status";
        }
    }
    
    $query .= " ORDER BY sa.due_date DESC";
    
    $stmt = $db->prepare($query);
    $stmt->bindParam(':user_id', $auth['user_id']);
    
    $i = 1;
    foreach ($enrolled_batches as $batch) {
        $stmt->bindValue($i++, $batch);
    }
    
    if ($status && $status !== 'Not Submitted') {
        $stmt->bindParam(':status', $status);
    }
    
    $stmt->execute();
    $assignments = $stmt->fetchAll();
    
    foreach ($assignments as &$assignment) {
        $assignment['is_overdue'] = false;
        
        if ($assignment['status'] === 'Not Submitted' && 
            strtotime($assignment['due_date']) < time()) {
            $assignment['is_overdue'] = true;
        }
        
        $assignment['days_until_due'] = null;
        if ($assignment['status'] === 'Not Submitted') {
            $days = floor((strtotime($assignment['due_date']) - time()) / (60 * 60 * 24));
            $assignment['days_until_due'] = $days;
        }
    }
    
    Response::success($assignments, 'Assignments retrieved successfully');
    
} catch (Exception $e) {
    error_log("Assignments error: " . $e->getMessage());
    Response::error('Failed to retrieve assignments', 500);
}
