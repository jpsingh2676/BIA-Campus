# API Connection Testing Guide

## 🔍 Quick API Health Check

### Method 1: Using Browser
Simply open this URL in your browser:
```
https://biakw.com/app/api/auth/login.php
```

**Expected Result:** You should see a JSON error response (because it requires POST method):
```json
{
  "success": false,
  "message": "Method not allowed"
}
```

✅ If you see this, your PHP files are working!

---

## 🧪 Test Login Endpoint

### Using curl (Terminal/Command Line):

```bash
# Test with actual credentials (replace with your test user)
curl -X POST https://biakw.com/app/api/auth/login.php \
  -H "Content-Type: application/json" \
  -d '{
    "email": "student@biakw.com",
    "password": "password"
  }'
```

### Using PowerShell (Windows):

```powershell
$body = @{
    email = "student@biakw.com"
    password = "password"
} | ConvertTo-Json

Invoke-RestMethod -Uri "https://biakw.com/app/api/auth/login.php" `
  -Method Post `
  -ContentType "application/json" `
  -Body $body
```

### Using JavaScript (Browser Console):

```javascript
fetch('https://biakw.com/app/api/auth/login.php', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    email: 'student@biakw.com',
    password: 'password'
  })
})
.then(res => res.json())
.then(data => console.log(data))
.catch(err => console.error(err));
```

---

## 📝 Testing Checklist

### Phase 1: Server & Database ✓
- [ ] PHP files uploaded to `https://biakw.com/app/api/`
- [ ] Database credentials updated in `config/database.php`
- [ ] Test user created in database with `confirmed = 1`
- [ ] JWT secret key set in `utils/JWT.php`

### Phase 2: API Endpoint Testing
- [ ] Login endpoint returns 200 with valid credentials
- [ ] Login endpoint returns 401 with invalid credentials
- [ ] Login endpoint returns JWT token
- [ ] Token includes correct user data

### Phase 3: Protected Endpoints
- [ ] Profile endpoint requires authentication
- [ ] Profile endpoint returns 401 without token
- [ ] Profile endpoint returns user data with valid token
- [ ] Courses endpoint works with authentication
- [ ] Attendance endpoint works with authentication
- [ ] Assignments endpoint works with authentication

### Phase 4: Mobile App Testing
- [ ] App starts without errors
- [ ] Login screen displays correctly
- [ ] Can enter credentials
- [ ] Submit button triggers API call
- [ ] Success: Redirects to dashboard
- [ ] Error: Shows error message
- [ ] Token is stored securely
- [ ] Token is sent with API requests
- [ ] Logout clears token

---

## 🐛 Common Issues & Solutions

### Issue 1: "Network request failed"
**Possible Causes:**
- Server not accessible
- SSL certificate issues
- CORS not configured

**Solution:**
```bash
# Test if server is accessible
curl -I https://biakw.com/app/api/auth/login.php
```

**Expected:** HTTP 200 or 405 (Method Not Allowed is OK)

---

### Issue 2: "Database connection failed"
**Solution:**
1. Check MySQL credentials in `config/database.php`
2. Verify database exists:
```sql
SHOW DATABASES LIKE 'biaedu_webportal';
```
3. Test connection manually:
```php
<?php
require_once 'config/database.php';
$db = new Database();
$conn = $db->getConnection();
echo "Connected successfully!";
?>
```

---

### Issue 3: "Invalid or expired token"
**Possible Causes:**
- JWT secret key mismatch
- Token expired (30 days)
- Token format incorrect

**Debug:**
1. Check JWT secret in `utils/JWT.php`
2. Verify token in request headers:
```
Authorization: Bearer eyJ0eXAiOiJKV1QiLCJhbGc...
```

---

### Issue 4: "Student profile not found"
**Solution:**
Create a complete student record:
```sql
-- 1. Create user
INSERT INTO users (email, password, firstname, lastname, role, type, confirmed) 
VALUES ('student@biakw.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Test', 'Student', 'student', 'student', 1);

-- 2. Get user ID
SELECT id FROM users WHERE email = 'student@biakw.com';

-- 3. Create student record (replace @user_id with actual ID from step 2)
INSERT INTO students (user_id, firstname, lastname, email, mobile, nationality, national_id, address, country, zipcode, registration_no, status) 
VALUES (@user_id, 'Test', 'Student', 'student@biakw.com', '+96512345678', 'Kuwait', '123456789', 'Test Address', 'Kuwait', '12345', 'STU001', 'active');
```

---

## 🔐 Test Authentication Flow

### Step 1: Login and Get Token
```bash
curl -X POST https://biakw.com/app/api/auth/login.php \
  -H "Content-Type: application/json" \
  -d '{"email":"student@biakw.com","password":"password"}' \
  | jq -r '.data.token'
```

**Save the token from response**

### Step 2: Test Protected Endpoint
```bash
# Replace YOUR_TOKEN_HERE with actual token from step 1
curl -X GET https://biakw.com/app/api/students/profile.php \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

**Expected:** Student profile data

---

## 📱 Mobile App Testing

### Step 1: Start App
```bash
# In project directory
npx expo start
```

### Step 2: Test on Device
1. Scan QR code with Expo Go app
2. App should load
3. Should show login screen

### Step 3: Test Login
1. Enter: `student@biakw.com`
2. Enter: `password`
3. Tap "Sign In"
4. Watch terminal for API requests
5. Should redirect to dashboard

### Step 4: Check Logs
**Terminal Output:**
```
POST https://biakw.com/app/api/auth/login.php
Status: 200
Response: { success: true, ... }
```

**App Console:**
- No error messages
- User data logged
- Token stored

---

## 📊 Expected API Responses

### Login Success (200)
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJ0eXAiOiJKV1QiLC...",
    "user": {
      "id": 1,
      "email": "student@biakw.com",
      "firstname": "Test",
      "lastname": "Student",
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

### Login Error (401)
```json
{
  "success": false,
  "message": "Invalid email or password"
}
```

### Profile Success (200)
```json
{
  "success": true,
  "message": "Profile retrieved successfully",
  "data": {
    "id": 1,
    "user_id": 1,
    "registration_no": "STU001",
    "firstname": "Test",
    "lastname": "Student",
    "email": "student@biakw.com",
    "mobile": "+96512345678",
    "address": "Test Address",
    "nationality": "Kuwait",
    "status": "active"
  }
}
```

---

## ✅ Success Criteria

Your setup is complete when:
1. ✅ Login endpoint returns token
2. ✅ Token validates on protected endpoints
3. ✅ Mobile app can login successfully
4. ✅ Dashboard loads with user data
5. ✅ All API requests include Bearer token
6. ✅ Logout removes token

---

## 🚀 Next Steps After Testing

Once login is working:
1. Test other student endpoints (courses, attendance, assignments)
2. Verify data is displayed correctly in mobile app
3. Test on both iOS and Android
4. Test on physical devices (not just simulator)
5. Implement error handling for network issues
6. Add loading states for all API calls

---

## 📞 Need Help?

If tests fail, check:
1. **PHP Error Logs:** `/var/log/apache2/error.log` or `/var/log/php/error.log`
2. **Browser Console:** F12 → Network tab
3. **Mobile App Logs:** Terminal output from `npx expo start`
4. **Database Logs:** Check MySQL query log

Common commands:
```bash
# Check PHP errors
tail -f /var/log/apache2/error.log

# Test database connection
mysql -u username -p biaedu_webportal

# Test API endpoint
curl -v https://biakw.com/app/api/auth/login.php
```
