-- ============================================================
-- BIA Campus Mobile App - Test User Setup Script
-- ============================================================
-- This script creates a test student user for mobile app testing
-- Password: password
-- Email: student@biakw.com
-- ============================================================

-- Step 1: Check if user already exists
SELECT 'Checking for existing user...' as status;
SELECT id, email, role, confirmed FROM users WHERE email = 'student@biakw.com';

-- Step 2: Create test user if not exists
-- Password hash for 'password': $2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi
INSERT INTO users (email, password, firstname, lastname, role, type, confirmed, created_at) 
SELECT 
  'student@biakw.com', 
  '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
  'Test',
  'Student',
  'student',
  'student',
  1,
  NOW()
WHERE NOT EXISTS (
  SELECT 1 FROM users WHERE email = 'student@biakw.com'
);

-- Step 3: Get the user_id
SET @test_user_id = (SELECT id FROM users WHERE email = 'student@biakw.com');
SELECT CONCAT('User ID: ', @test_user_id) as status;

-- Step 4: Create student record if not exists
INSERT INTO students (
  user_id, 
  registration_no, 
  firstname, 
  lastname, 
  email, 
  mobile, 
  nationality, 
  national_id, 
  address, 
  city,
  country, 
  zipcode, 
  status,
  admission_date,
  created_at
) 
SELECT 
  @test_user_id,
  'STU001',
  'Test',
  'Student',
  'student@biakw.com',
  '+96512345678',
  'Kuwait',
  '123456789',
  '123 Test Street, Block 1',
  'Kuwait City',
  'Kuwait',
  '12345',
  'active',
  CURDATE(),
  NOW()
WHERE NOT EXISTS (
  SELECT 1 FROM students WHERE user_id = @test_user_id
);

-- Step 5: Verify the setup
SELECT 'Verification - User Record:' as status;
SELECT 
  id,
  email,
  firstname,
  lastname,
  role,
  type,
  confirmed,
  created_at
FROM users 
WHERE email = 'student@biakw.com';

SELECT 'Verification - Student Record:' as status;
SELECT 
  s.id,
  s.user_id,
  s.registration_no,
  s.firstname,
  s.lastname,
  s.email,
  s.mobile,
  s.nationality,
  s.status,
  s.admission_date
FROM students s
WHERE s.user_id = @test_user_id;

-- ============================================================
-- Test Credentials Summary
-- ============================================================
-- Email: student@biakw.com
-- Password: password
-- Registration No: STU001
-- Status: active
-- Confirmed: Yes (1)
-- ============================================================

-- ============================================================
-- Additional Test Users (Optional)
-- ============================================================

-- Create a second test student
INSERT INTO users (email, password, firstname, lastname, role, type, confirmed, created_at) 
SELECT 
  'john.doe@biakw.com', 
  '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
  'John',
  'Doe',
  'student',
  'student',
  1,
  NOW()
WHERE NOT EXISTS (
  SELECT 1 FROM users WHERE email = 'john.doe@biakw.com'
);

SET @john_user_id = (SELECT id FROM users WHERE email = 'john.doe@biakw.com');

INSERT INTO students (
  user_id, 
  registration_no, 
  firstname, 
  lastname, 
  email, 
  mobile, 
  nationality, 
  national_id, 
  address, 
  city,
  country, 
  zipcode, 
  status,
  admission_date,
  created_at
) 
SELECT 
  @john_user_id,
  'STU002',
  'John',
  'Doe',
  'john.doe@biakw.com',
  '+96512345679',
  'Kuwait',
  '123456790',
  '456 Test Avenue, Block 2',
  'Kuwait City',
  'Kuwait',
  '12346',
  'active',
  CURDATE(),
  NOW()
WHERE NOT EXISTS (
  SELECT 1 FROM students WHERE user_id = @john_user_id
);

-- ============================================================
-- Sample Test Data (Optional)
-- ============================================================

-- Add a test course
INSERT INTO courses (course_name, course_code, course_description, course_fee, duration, status, created_at)
SELECT 
  'Introduction to Computer Science',
  'CS101',
  'Learn the fundamentals of computer science and programming',
  '500.000',
  '3 Months',
  'Published',
  NOW()
WHERE NOT EXISTS (
  SELECT 1 FROM courses WHERE course_code = 'CS101'
);

-- Add a test batch
SET @test_course_id = (SELECT id FROM courses WHERE course_code = 'CS101');

INSERT INTO batches (batch_name, course_id, start_date, end_date, max_students, status, created_at)
SELECT 
  'CS101 - Batch 1 - Spring 2025',
  @test_course_id,
  DATE_ADD(CURDATE(), INTERVAL 7 DAY),
  DATE_ADD(CURDATE(), INTERVAL 97 DAY),
  30,
  'Ongoing',
  NOW()
WHERE @test_course_id IS NOT NULL
AND NOT EXISTS (
  SELECT 1 FROM batches WHERE batch_name = 'CS101 - Batch 1 - Spring 2025'
);

-- Enroll test students in the course
SET @test_batch_id = (SELECT id FROM batches WHERE batch_name = 'CS101 - Batch 1 - Spring 2025');

INSERT INTO student_course_enrollment (student_id, course_id, batch_id, enrollment_date, status, created_at)
SELECT 
  (SELECT id FROM students WHERE user_id = @test_user_id),
  @test_course_id,
  @test_batch_id,
  CURDATE(),
  'Enrolled',
  NOW()
WHERE @test_batch_id IS NOT NULL
AND @test_course_id IS NOT NULL
AND NOT EXISTS (
  SELECT 1 FROM student_course_enrollment 
  WHERE student_id = (SELECT id FROM students WHERE user_id = @test_user_id)
  AND course_id = @test_course_id
);

-- ============================================================
-- Verification Summary
-- ============================================================
SELECT 'Setup Complete!' as status;
SELECT COUNT(*) as total_users FROM users WHERE email LIKE '%@biakw.com%';
SELECT COUNT(*) as total_students FROM students WHERE email LIKE '%@biakw.com%';
SELECT COUNT(*) as total_courses FROM courses WHERE status = 'Published';
SELECT COUNT(*) as total_batches FROM batches WHERE status = 'Ongoing';
SELECT COUNT(*) as total_enrollments FROM student_course_enrollment WHERE status = 'Enrolled';

-- ============================================================
-- Test Credentials to Use in Mobile App
-- ============================================================
-- User 1:
--   Email: student@biakw.com
--   Password: password
--   Registration No: STU001
--
-- User 2:
--   Email: john.doe@biakw.com
--   Password: password
--   Registration No: STU002
-- ============================================================
