<?php
/**
 * Student Courses Endpoint
 * Place this file in: https://biakw.com/app/api/students/courses.php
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
    
    $database = new Database();
    $db = $database->getConnection();
    
    $student_query = "SELECT id FROM students WHERE user_id = :user_id LIMIT 1";
    $student_stmt = $db->prepare($student_query);
    $student_stmt->bindParam(':user_id', $auth['user_id']);
    $student_stmt->execute();
    $student = $student_stmt->fetch();
    
    if (!$student) {
        Response::error('Student not found', 404);
    }
    
    $query = "SELECT 
                c.id, c.course_name, c.course_code, c.course_description, c.duration,
                b.id as batch_id, b.batch_name, b.start_date, b.end_date, b.status as batch_status,
                sce.status as enrollment_status, sce.enrollment_date, sce.grade,
                t.firstname as teacher_firstname, t.lastname as teacher_lastname
              FROM student_course_enrollment sce
              INNER JOIN courses c ON sce.course_id = c.id
              LEFT JOIN batches b ON sce.batch_id = b.id
              LEFT JOIN users t ON c.teacher_id = t.id
              WHERE sce.student_id = :student_id
              ORDER BY sce.enrollment_date DESC";
    
    $stmt = $db->prepare($query);
    $stmt->bindParam(':student_id', $student['id']);
    $stmt->execute();
    
    $courses = $stmt->fetchAll();
    
    foreach ($courses as &$course) {
        $course['teacher_name'] = trim(($course['teacher_firstname'] ?? '') . ' ' . ($course['teacher_lastname'] ?? ''));
        unset($course['teacher_firstname']);
        unset($course['teacher_lastname']);
    }
    
    Response::success($courses, 'Courses retrieved successfully');
    
} catch (Exception $e) {
    error_log("Courses error: " . $e->getMessage());
    Response::error('Failed to retrieve courses', 500);
}
