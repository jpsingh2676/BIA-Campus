<?php
/**
 * Login Endpoint
 * Place this file in: https://biakw.com/app/api/auth/login.php
 */

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../utils/Response.php';
require_once __DIR__ . '/../utils/JWT.php';

header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    Response::error('Method not allowed', 405);
}

try {
    $data = json_decode(file_get_contents("php://input"));
    
    if (!isset($data->email) || !isset($data->password)) {
        Response::error('Email and password are required', 400);
    }
    
    $database = new Database();
    $db = $database->getConnection();
    
    $query = "SELECT u.id, u.email, u.password, u.firstname, u.lastname, u.role, u.type, u.confirmed,
                     s.id as student_id, s.registration_no, s.profile_pic as student_profile_pic,
                     e.id as employee_id, e.profile_pic as employee_profile_pic
              FROM users u
              LEFT JOIN students s ON u.id = s.user_id
              LEFT JOIN employees e ON u.id = e.user_id
              WHERE u.email = :email
              LIMIT 1";
    
    $stmt = $db->prepare($query);
    $stmt->bindParam(':email', $data->email);
    $stmt->execute();
    
    $user = $stmt->fetch();
    
    if (!$user) {
        Response::error('Invalid email or password', 401);
    }
    
    if (!password_verify($data->password, $user['password'])) {
        Response::error('Invalid email or password', 401);
    }
    
    if ($user['confirmed'] != 1) {
        Response::error('Please confirm your email address', 403);
    }
    
    $ip_address = $_SERVER['REMOTE_ADDR'] ?? null;
    $user_agent = $_SERVER['HTTP_USER_AGENT'] ?? null;
    
    $log_query = "INSERT INTO login_history (user_id, login_ip, user_agent, status) 
                  VALUES (:user_id, :login_ip, :user_agent, 'Success')";
    $log_stmt = $db->prepare($log_query);
    $log_stmt->bindParam(':user_id', $user['id']);
    $log_stmt->bindParam(':login_ip', $ip_address);
    $log_stmt->bindParam(':user_agent', $user_agent);
    $log_stmt->execute();
    
    $update_query = "UPDATE users SET last_login_ip = :ip, last_login_time = NOW() WHERE id = :user_id";
    $update_stmt = $db->prepare($update_query);
    $update_stmt->bindParam(':ip', $ip_address);
    $update_stmt->bindParam(':user_id', $user['id']);
    $update_stmt->execute();
    
    $tokenPayload = [
        'user_id' => $user['id'],
        'email' => $user['email'],
        'role' => $user['role'],
        'type' => $user['type'],
        'iat' => time(),
        'exp' => time() + (30 * 24 * 60 * 60)
    ];
    
    $token = JWT::encode($tokenPayload);
    
    $profile_pic = null;
    if ($user['role'] === 'student' && $user['student_profile_pic']) {
        $profile_pic = $user['student_profile_pic'];
    } elseif ($user['employee_profile_pic']) {
        $profile_pic = $user['employee_profile_pic'];
    }
    
    Response::success([
        'token' => $token,
        'user' => [
            'id' => $user['id'],
            'email' => $user['email'],
            'firstname' => $user['firstname'],
            'lastname' => $user['lastname'],
            'role' => $user['role'],
            'type' => $user['type'],
            'student_id' => $user['student_id'],
            'employee_id' => $user['employee_id'],
            'registration_no' => $user['registration_no'],
            'profile_pic' => $profile_pic
        ]
    ], 'Login successful', 200);
    
} catch (Exception $e) {
    error_log("Login error: " . $e->getMessage());
    Response::error('Login failed: ' . $e->getMessage(), 500);
}
