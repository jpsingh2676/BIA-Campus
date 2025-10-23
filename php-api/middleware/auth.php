<?php
/**
 * Authentication Middleware
 * Place this file in: https://biakw.com/app/api/middleware/auth.php
 */

require_once __DIR__ . '/../utils/JWT.php';
require_once __DIR__ . '/../utils/Response.php';
require_once __DIR__ . '/../config/database.php';

class AuthMiddleware {
    public static function authenticate() {
        $token = JWT::getBearerToken();
        
        if (!$token) {
            Response::error('Authorization token required', 401);
        }
        
        $decoded = JWT::decode($token);
        
        if (!$decoded) {
            Response::error('Invalid or expired token', 401);
        }
        
        return $decoded;
    }

    public static function getUserFromToken() {
        $token = JWT::getBearerToken();
        
        if (!$token) {
            return null;
        }
        
        $decoded = JWT::decode($token);
        
        if (!$decoded) {
            return null;
        }
        
        $database = new Database();
        $db = $database->getConnection();
        
        $query = "SELECT u.id, u.email, u.firstname, u.lastname, u.role, u.type,
                         s.id as student_id, s.registration_no, s.profile_pic,
                         e.id as employee_id
                  FROM users u
                  LEFT JOIN students s ON u.id = s.user_id
                  LEFT JOIN employees e ON u.id = e.user_id
                  WHERE u.id = :user_id";
        
        $stmt = $db->prepare($query);
        $stmt->bindParam(':user_id', $decoded['user_id']);
        $stmt->execute();
        
        return $stmt->fetch();
    }
}
