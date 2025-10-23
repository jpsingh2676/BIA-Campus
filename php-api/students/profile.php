<?php
/**
 * Student Profile Endpoint
 * Place this file in: https://biakw.com/app/api/students/profile.php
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
    
    $query = "SELECT s.*, u.email, u.firstname, u.lastname
              FROM students s
              INNER JOIN users u ON s.user_id = u.id
              WHERE s.user_id = :user_id
              LIMIT 1";
    
    $stmt = $db->prepare($query);
    $stmt->bindParam(':user_id', $auth['user_id']);
    $stmt->execute();
    
    $student = $stmt->fetch();
    
    if (!$student) {
        Response::error('Student profile not found', 404);
    }
    
    unset($student['created_at']);
    unset($student['updated_at']);
    
    Response::success($student, 'Profile retrieved successfully');
    
} catch (Exception $e) {
    error_log("Profile error: " . $e->getMessage());
    Response::error('Failed to retrieve profile', 500);
}
