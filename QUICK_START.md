# 🚀 BIA Campus Mobile App - Quick Start Guide

## ✅ Current Status

Your mobile app is **READY TO TEST** with the backend!

- ✅ PHP API files created and ready for upload
- ✅ Mobile app configured to connect to `https://biakw.com/app/api/`
- ✅ Authentication flow implemented
- ✅ Student endpoints ready

---

## 📋 Step-by-Step Setup (5 Minutes)

### Step 1: Upload PHP Files to Server ✅ (DONE)
Files uploaded to: `https://biakw.com/app/api/`

```
api/
├── config/
│   └── database.php          ✅ Credentials updated
├── utils/
│   ├── Response.php          ✅
│   └── JWT.php               ✅
├── middleware/
│   └── auth.php              ✅
├── auth/
│   └── login.php             ✅
└── students/
    ├── profile.php           ✅
    ├── courses.php           ✅
    ├── attendance.php        ✅
    └── assignments.php       ✅
```

### Step 2: Create Test User in Database
Run the SQL script: `test-user-setup.sql`

**Option A: Using phpMyAdmin**
1. Login to phpMyAdmin
2. Select database: `biaedu_webportal`
3. Go to SQL tab
4. Copy and paste content from `test-user-setup.sql`
5. Click "Go"

**Option B: Using MySQL Command Line**
```bash
mysql -u your_username -p biaedu_webportal < test-user-setup.sql
```

**Test Credentials Created:**
- Email: `student@biakw.com`
- Password: `password`

---

## 🧪 Step 3: Test API Connection

### Quick Test (30 seconds)
Open browser and visit:
```
https://biakw.com/app/api/auth/login.php
```

**Expected:** JSON error (this is good - means PHP is working!)
```json
{"success":false,"message":"Method not allowed"}
```

### Full Test (2 minutes)
Use curl to test login:

```bash
curl -X POST https://biakw.com/app/api/auth/login.php \
  -H "Content-Type: application/json" \
  -d '{"email":"student@biakw.com","password":"password"}'
```

**Expected:** Success response with JWT token
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJ0eXAiOi...",
    "user": {
      "id": 1,
      "email": "student@biakw.com",
      ...
    }
  }
}
```

---

## 📱 Step 4: Test Mobile App

### Start the App
```bash
# In your project directory
npx expo start
```

### Test on Device
1. Open Expo Go app on your phone
2. Scan the QR code
3. App should launch and show login screen

### Login
1. Enter email: `student@biakw.com`
2. Enter password: `password`
3. Tap "Sign In"

**Expected:**
- Loading indicator appears
- Success: Redirects to dashboard
- Shows "Welcome, Test Student"

---

## 🎯 What Works Right Now

### ✅ Authentication
- [x] Login with email/password
- [x] JWT token generation
- [x] Secure token storage
- [x] Auto-login on app restart
- [x] Logout functionality

### ✅ Student Features
- [x] View profile
- [x] Dashboard with stats
- [x] Courses list
- [x] Attendance summary
- [x] Assignments list

### ✅ Security
- [x] Password hashing (bcrypt)
- [x] JWT token validation
- [x] CORS headers configured
- [x] Protected endpoints

---

## 📊 API Endpoints Available

### Public Endpoints
- `POST /auth/login.php` - User login

### Protected Endpoints (Requires JWT Token)
- `GET /students/profile.php` - Get student profile
- `GET /students/courses.php` - Get enrolled courses
- `GET /students/attendance.php` - Get attendance records
- `GET /students/assignments.php` - Get assignments

---

## 🐛 Troubleshooting

### Issue: "Network request failed"
**Solution:**
```bash
# Test if API is accessible
curl -I https://biakw.com/app/api/auth/login.php
```
Should return HTTP 200 or 405

### Issue: "Database connection failed"
**Solution:**
1. Check credentials in `api/config/database.php`
2. Verify database name: `biaedu_webportal`
3. Test MySQL connection:
```bash
mysql -u username -p biaedu_webportal
```

### Issue: "Invalid email or password"
**Solution:**
1. Verify test user exists:
```sql
SELECT * FROM users WHERE email = 'student@biakw.com';
```
2. Check `confirmed` column is 1
3. Re-run `test-user-setup.sql`

### Issue: App shows error on login
**Solution:**
1. Check terminal logs for API requests
2. Look for response status code
3. Check error message in Alert
4. Verify API URL in `constants/api.ts`

---

## 📖 Documentation Reference

Detailed guides available:
- `API_SETUP_GUIDE.md` - Complete API setup instructions
- `TEST_API_CONNECTION.md` - Comprehensive testing guide
- `test-user-setup.sql` - Database test data script

---

## 🎉 Success Checklist

Mark each item when completed:

### Backend Setup
- [ ] PHP files uploaded to server
- [ ] Database credentials configured
- [ ] Test user created in database
- [ ] API endpoint responds to requests

### API Testing
- [ ] Login endpoint returns JWT token
- [ ] Profile endpoint returns student data
- [ ] Token validation works
- [ ] CORS headers configured

### Mobile App Testing
- [ ] App starts without errors
- [ ] Login screen displays
- [ ] Login succeeds with test credentials
- [ ] Dashboard displays user data
- [ ] Navigation works between tabs
- [ ] Logout removes token

---

## 🚀 Next Steps After Testing

Once login works successfully:

1. **Test on Multiple Devices**
   - iOS simulator
   - Android emulator
   - Physical iPhone
   - Physical Android phone

2. **Test All Features**
   - View courses
   - Check attendance
   - View assignments
   - Update profile
   - Logout and login again

3. **Add Real Data**
   - Create actual courses
   - Enroll students
   - Add attendance records
   - Create assignments

4. **Customize Branding**
   - Update colors
   - Add school logo
   - Customize welcome messages

5. **Deploy to Production**
   - Test thoroughly
   - Update API URLs if needed
   - Build production app
   - Submit to App Store/Play Store

---

## 💡 Tips

- Always test API endpoints with curl/Postman first
- Check server logs for PHP errors
- Monitor mobile app console for JavaScript errors
- Keep test credentials handy
- Document any custom changes

---

## 🆘 Need Help?

**Check logs:**
- PHP errors: `/var/log/apache2/error.log`
- MySQL errors: Check MySQL error log
- Mobile app: Terminal output from `npx expo start`

**Common commands:**
```bash
# Test API
curl -v https://biakw.com/app/api/auth/login.php

# Check database
mysql -u username -p biaedu_webportal

# View PHP errors
tail -f /var/log/apache2/error.log

# Restart mobile app
npx expo start --clear
```

---

## 📞 Support

If you encounter issues:
1. Review error messages carefully
2. Check documentation files
3. Test API independently from mobile app
4. Verify database records exist
5. Check server/network connectivity

---

## ✨ You're All Set!

Your BIA Campus mobile app is ready to connect to the backend. Follow the steps above to test the connection and start using the app!

Good luck! 🎓📱
