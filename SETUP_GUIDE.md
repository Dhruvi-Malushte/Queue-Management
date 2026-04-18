# 🚀 SETUP GUIDE - Step by Step

Follow these simple steps to get your Queue Management System running in minutes!

---

## 📋 Prerequisites Check

Before starting, make sure you have:

- [ ] **Node.js installed** (version 14 or higher)
  ```bash
  node --version
  # Should show v14.x.x or higher
  ```

- [ ] **MongoDB installed and running**
  ```bash
  # Check if MongoDB is running
  mongosh --eval "db.version()"
  # Should show MongoDB version
  ```

If you don't have these, install them first:
- Node.js: https://nodejs.org/
- MongoDB: https://www.mongodb.com/try/download/community

---

## 🎯 Step 1: Extract & Navigate

```bash
# Extract the zip file
unzip queue-management-phone-login.zip

# Go to the project folder
cd queue-management-phone-login

# Verify files are there
ls
# Should show: models/ index.html server.js package.json README.md
```

---

## 📦 Step 2: Install Dependencies

```bash
# Install all required packages
npm install

# Wait for installation to complete...
# You should see: "added X packages"
```

This installs:
- Express (web server)
- Mongoose (MongoDB connection)
- bcryptjs (password encryption)

---

## 🗄️ Step 3: Setup Database

### Option A: Use Default Local MongoDB

If MongoDB is running locally on default port (27017), you're all set! Skip to Step 4.

### Option B: Use Custom MongoDB Connection

```bash
# Copy the example environment file
cp .env.example .env

# Edit the .env file
nano .env
# or
code .env

# Update MONGODB_URI if needed:
MONGODB_URI=mongodb://localhost:27017/queueManagement
PORT=3000
```

### Option C: Use MongoDB Atlas (Cloud)

1. Get your MongoDB Atlas connection string
2. Create .env file:
```bash
cp .env.example .env
```
3. Edit .env and add:
```
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/queueManagement
PORT=3000
```

---

## 🚀 Step 4: Start the Server

```bash
# Start the application
npm start

# You should see:
# Server running on http://localhost:3000
# MongoDB connected
# Phone-based authentication enabled for patients
```

**Server is now running!** Keep this terminal window open.

---

## 🌐 Step 5: Open in Browser

1. Open your web browser
2. Go to: **http://localhost:3000**
3. You should see the Queue Management System login page

---

## 👤 Step 6: Create First Admin User

Since this is a fresh installation, create the first admin user:

**Open a NEW terminal window** (keep the server running in the first one)

```bash
# Open MongoDB shell
mongosh

# Select the database
use queueManagement

# Create admin user
db.users.insertOne({
    name: "Admin",
    email: "admin@hospital.com",
    password: "$2a$10$XOPbrlUPQdwdJUpSrIF6X.LbE8eeoooGsZbvZ9KarAS6oI9Z5bLei",
    role: "admin"
})

# Exit MongoDB shell
exit
```

**Admin Credentials Created:**
- Email: `admin@hospital.com`
- Password: `admin123`

---

## ✅ Step 7: Test the System

### Test 1: Patient Registration

1. In browser, click **"Register here"**
2. Fill in the form:
   - Name: Test Patient
   - Age: 25
   - Gender: Male
   - Phone: **9876543210**
   - Password: test123
   - Confirm Password: test123
3. Click **Register**
4. Should see: "Registration successful! Please login."

### Test 2: Patient Login

1. Select **"Patient"** role
2. Notice the form shows "Phone Number" field
3. Enter phone: **9876543210**
4. Enter password: **test123**
5. Click **Login**
6. Should see: Patient Dashboard

### Test 3: Admin Login

1. Logout (if logged in)
2. Select **"Admin"** role
3. Notice the form switches to "Email" field
4. Enter email: **admin@hospital.com**
5. Enter password: **admin123**
6. Click **Login**
7. Should see: Admin Dashboard

### Test 4: Add a Doctor

1. Login as admin (from Test 3)
2. Click **"Add Doctor"**
3. Fill in:
   - Name: Dr. Smith
   - Specialization: Cardiology
   - Email: drsmith@hospital.com (optional)
4. Click **Add Doctor**
5. Should see doctor in the list

### Test 5: Book Appointment (as Patient)

1. Logout and login as patient (phone: 9876543210)
2. Click **"Book Appointment"**
3. Select doctor: Dr. Smith
4. Select today's date
5. Click any time slot (e.g., 9:00)
6. Should see: "Appointment Booked! Token #1"

---

## 🎉 Congratulations!

Your Queue Management System is now fully operational!

---

## 📱 Quick Reference

### Patient Login
- Role: **Patient**
- Username: **Phone Number** (10 digits)
- Example: 9876543210

### Admin Login
- Role: **Admin**
- Username: **Email**
- Default: admin@hospital.com / admin123

### Doctor Login
- Role: **Doctor**
- Username: **Email**
- Must be added by admin first

---

## 🐛 Troubleshooting

### Problem: npm install fails
```bash
# Clear cache and retry
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

### Problem: Can't connect to MongoDB
```bash
# Check if MongoDB is running
sudo systemctl status mongod

# Start MongoDB
sudo systemctl start mongod
```

### Problem: Port 3000 already in use
```bash
# Option 1: Use different port
# Edit .env and change PORT=3000 to PORT=3001

# Option 2: Kill process on port 3000
lsof -ti:3000 | xargs kill -9
```

### Problem: "Phone number already registered"
This is normal! It means someone already used that phone number.
- Try a different number (e.g., 9876543211)
- Or login instead of registering

### Problem: Browser shows blank page
- Make sure server is running (check terminal)
- Try refreshing the page (Ctrl+R or Cmd+R)
- Clear browser cache (Ctrl+Shift+Delete)

---

## 🔄 Daily Usage

### To Start the Server
```bash
cd queue-management-phone-login
npm start
```

### To Stop the Server
Press **Ctrl+C** in the terminal where server is running

### To Restart After Changes
```bash
# Stop server (Ctrl+C)
# Start again
npm start
```

---

## 📞 Need Help?

1. Check the **README.md** file for detailed documentation
2. Review error messages in:
   - Browser console (press F12)
   - Terminal where server is running
3. Make sure MongoDB is running
4. Verify all dependencies are installed (`npm install`)

---

## 🎯 Next Steps

Now that your system is running, you can:

1. **Add more doctors** (as admin)
2. **Register more patients**
3. **Book appointments**
4. **Test the queue system**
5. **Customize** (see README.md)

---

**Enjoy your Queue Management System! 🏥✨**
