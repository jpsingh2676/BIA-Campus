<?php
/**
 * Database Configuration for BIA Campus Mobile API
 * Place this file in: https://biakw.com/app/api/config/database.php
 */

class Database {
    private $host = "localhost";
    private $db_name = "biaedu_webportal";
    private $username = "your_db_username"; // Update with your MySQL username
    private $password = "your_db_password"; // Update with your MySQL password
    private $charset = "utf8mb4";
    public $conn;

    public function getConnection() {
        $this->conn = null;
        
        try {
            $dsn = "mysql:host=" . $this->host . ";dbname=" . $this->db_name . ";charset=" . $this->charset;
            $options = [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES => false,
            ];
            
            $this->conn = new PDO($dsn, $this->username, $this->password, $options);
        } catch(PDOException $exception) {
            error_log("Connection error: " . $exception->getMessage());
            throw new Exception("Database connection failed");
        }
        
        return $this->conn;
    }
}
