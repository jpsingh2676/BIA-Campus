# BIA Campus Mobile API Setup Guide

## Current Status ✅
- PHP API files uploaded to `https://biakw.com/app/api/`
- Database credentials configured in `database.php`
- Mobile app configured to connect to the API

## Step 1: Verify PHP API Files Structure

Your server should have the following file structure:

```
https://biakw.com/app/api/
├── config/
│   └── database.php          ✅ Updated with DB credentials
├── utils/
│   ├── Response.php
│   └── JWT.php
├── middleware/
│   └── auth.php
└── auth/
    └── login.php
```

## Step 2: Test API Endpoint Directly

### Test using curl (from terminal):

```bash
curl -X POST https://biakw.com/app/api/auth/login.php \
  -H "Content-Type: application/json" \
  -d '{"email":"student@biakw.com","password":"your_password"}'
```

### Test using Postman or Insomnia:

**Endpoint:** `POST https://biakw.com/app/api/auth/login.php`

**Headers:**
```
Content-Type: application/json
```

**Body (JSON):**
```json
{
  "email": "student@biakw.com",
  "password": "your_test_password"
}
```

### Expected Success Response:

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...",
    "user": {
      "id": 1,
      "email": "student@biakw.com",
      "firstname": "John",
      "lastname": "Doe",
      "role": "student",
      "type": "student",
      "student_id": 1,
      "employee_id": null,
      "registration_no": "STU001",
      "profile_pic": null
    }
  }
}
```

### Expected Error Responses:

**Invalid credentials:**
```json
{
  "success": false,
  "message": "Invalid email or password"
}
```

**Email not confirmed:**
```json
{
  "success": false,
  "message": "Please confirm your email address"
}
```

## Step 3: Create Test User in Database

If you don't have a test user yet, run this SQL in your MySQL database:

```sql
-- Insert test user
INSERT INTO users (email, password, firstname, lastname, role, type, confirmed) 
VALUES (
  'student@biakw.com', 
  '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', -- password: password
  'Test',
  'Student',
  'student',
  'student',
  1
);

-- Get the user_id from the above insert
SET @user_id = LAST_INSERT_ID();

-- Insert test student record
INSERT INTO students (user_id, firstname, lastname, email, mobile, nationality, national_id, address, country, zipcode, registration_no, status) 
VALUES (
  @user_id,
  'Test',
  'Student',
  'student@biakw.com',
  '+96512345678',
  'Kuwait',
  '123456789',
  'Test Address',
  'Kuwait',
  '12345',
  'STU001',
  'active'
);
```

**Test credentials:**
- Email: `student@biakw.com`
- Password: `password`

## Step 4: Test Mobile App Connection

1. **Start the development server:**
   ```bash
   npx expo start
   ```

2. **Test on device/simulator:**
   - Open Expo Go app on your phone
   - Scan the QR code
   - Navigate to login screen
   - Try logging in with test credentials

3. **Check console logs:**
   - Look for API requests in terminal
   - Check for any network errors

## Step 5: Troubleshooting

### Issue: "Network request failed"
**Solution:**
- Verify the API URL is accessible: `https://biakw.com/app/api/auth/login.php`
- Check if CORS headers are properly set in PHP files
- Verify SSL certificate is valid

### Issue: "Database connection failed"
**Solution:**
- Verify database credentials in `config/database.php`
- Check if MySQL user has proper permissions
- Verify database name is correct: `biaedu_webportal`

### Issue: "Invalid email or password"
**Solution:**
- Verify user exists in database with `confirmed = 1`
- Check password is hashed correctly using PHP's `password_hash()`
- Test direct database query to verify user data

### Issue: "JWT token error"
**Solution:**
- Verify `JWT.php` is uploaded correctly
- Check JWT secret key is set in `JWT.php`
- Ensure PHP has required JSON functions enabled

## Step 6: Enable Additional API Endpoints

Once login works, you can enable other endpoints:

### Student Profile
- **File:** `php-api/students/profile.php`
- **Endpoint:** `GET https://biakw.com/app/api/students/profile.php`
- **Auth:** Required (Bearer token)

### Student Courses
- **File:** `php-api/students/courses.php`
- **Endpoint:** `GET https://biakw.com/app/api/students/courses.php`
- **Auth:** Required (Bearer token)

### Student Attendance
- **File:** `php-api/students/attendance.php`
- **Endpoint:** `GET https://biakw.com/app/api/students/attendance.php`
- **Auth:** Required (Bearer token)

### Student Assignments
- **File:** `php-api/students/assignments.php`
- **Endpoint:** `GET https://biakw.com/app/api/students/assignments.php`
- **Auth:** Required (Bearer token)

## Step 7: Verify API Responses

The mobile app expects responses in this format:

```typescript
interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}
```

Make sure all PHP endpoints return this format using the `Response` class:

```php
// Success
Response::success($data, 'Message', 200);

// Error
Response::error('Error message', 400);
```

## Step 8: Test Complete Flow

1. ✅ Login with test credentials
2. ✅ Token is stored securely
3. ✅ Navigate to dashboard (token sent in header)
4. ✅ View courses list
5. ✅ View attendance
6. ✅ View assignments
7. ✅ Logout (token removed)

## Need Help?

If you encounter any issues:

1. Check PHP error logs on server
2. Check browser/app console for errors
3. Verify API endpoint URLs are correct
4. Test endpoints individually using Postman/curl
5. Verify database connection and credentials

## Next Steps

After successful login test:
1. ✅ Test all student endpoints
2. ✅ Implement student dashboard with real data
3. ✅ Add course enrollment functionality
4. ✅ Implement assignment submissions
5. ✅ Add attendance viewing
6. ✅ Test on both iOS and Android devices
