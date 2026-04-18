# Queue Management System - Phone Login Version

A queue management system with **phone number authentication** for patients and email authentication for admin/doctors.

## ✨ Features

- 🔐 **Phone Number Login** for patients (10-digit Indian mobile numbers)
- 📧 **Email Login** for admin and doctors
- 📅 **Appointment Booking** with time slots
- 👨‍⚕️ **Doctor Management** (admin feature)
- 📊 **Queue Management** (real-time patient queue tracking)
- 🔄 **Token System** (automatic token generation)
- 📱 **Mobile-Friendly** UI

## 🚀 Quick Start

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (running locally or remote)

### Installation

1. **Extract the zip file**
```bash
unzip queue-management-phone-login.zip
cd queue-management-phone-login
```

2. **Install dependencies**
```bash
npm install
```

3. **Configure MongoDB** (optional)
```bash
# Copy .env.example to .env
cp .env.example .env

# Edit .env and update MongoDB URI if needed
# Default: mongodb://localhost:27017/queueManagement
```

4. **Start the server**
```bash
npm start
```

5. **Access the application**
```
Open browser: http://localhost:3000
```

## 📱 How to Use

### Patient Registration & Login

**Registration:**
1. Click "Register here"
2. Fill in your details:
   - Name
   - Age
   - Gender
   - **Phone Number** (10 digits, e.g., 9876543210)
   - Password
3. Click Register

**Login:**
1. Select "Patient" role
2. Enter your 10-digit phone number
3. Enter password
4. Click Login

### Admin/Doctor Login

**Login:**
1. Select "Admin" or "Doctor" role
2. Enter email address
3. Enter password
4. Click Login

**Default Admin Credentials:**
You'll need to create the first admin user directly in MongoDB:

```javascript
// In MongoDB shell
use queueManagement

db.users.insertOne({
    name: "Admin",
    email: "admin@hospital.com",
    password: "$2a$10$XOPbrlUPQdwdJUpSrIF6X.LbE8eeoooGsZbvZ9KarAS6oI9Z5bLei", // password: admin123
    role: "admin"
})
```

## 🏥 Patient Workflow

1. **Login** with phone number
2. **Book Appointment**:
   - Select doctor
   - Choose date
   - Pick time slot
   - Get token number
3. **View Queue**:
   - Check current queue status
   - See your position
   - Know who's being served

## 👨‍⚕️ Doctor Workflow

1. **Login** with email
2. **View Queue**:
   - See all appointments for the day
   - Check waiting patients
3. **Call Next Patient**:
   - Mark current patient as done
   - Automatically call next in queue

## 🔧 Admin Workflow

1. **Login** with email
2. **Manage Doctors**:
   - Add new doctors
   - View doctor list
   - Remove doctors

## 📊 Project Structure

```
queue-management-phone-login/
├── models/
│   ├── User.js           # User model (patients, admin, doctors)
│   ├── Doctor.js         # Doctor details model
│   └── Appointment.js    # Appointment/queue model
├── index.html            # Frontend UI
├── server.js             # Backend API
├── package.json          # Dependencies
├── .env.example          # Environment variables template
├── .gitignore           # Git ignore rules
└── README.md            # This file
```

## 🔐 Authentication Details

### Patient Authentication
- **Login Field:** Phone Number (10 digits)
- **Format:** 9876543210 (no spaces or special characters)
- **Validation:** Must be exactly 10 numeric digits

### Admin/Doctor Authentication
- **Login Field:** Email Address
- **Format:** standard email (e.g., doctor@hospital.com)
- **Validation:** Must contain @ symbol

## 🗄️ Database Collections

### users
- Stores all users (patients, admin, doctors)
- Patients: identified by phone number
- Admin/Doctors: identified by email

### doctors
- Stores doctor information
- Name, specialization, email

### appointments
- Stores all appointments
- Token numbers, queue status, time slots

## ⚙️ Configuration

### Environment Variables (.env)

```env
MONGODB_URI=mongodb://localhost:27017/queueManagement
PORT=3000
```

### Customization

**Change Phone Number Length:**
Edit in both `index.html` and `server.js`:
```javascript
// Change from 10 to desired length
if (!/^\d{10}$/.test(phone)) { ... }
```

**Change Time Slots:**
Edit in `index.html`:
```javascript
function generateSlots(){
    const slots = [];
    for(let h = 9; h <= 17; h++){  // Change these hours
        slots.push(`${h}:00`, `${h}:30`);
    }
    return slots;
}
```

## 🐛 Troubleshooting

### Can't Connect to MongoDB
**Error:** `MongoServerError: connect ECONNREFUSED`
**Solution:** 
```bash
# Start MongoDB
sudo systemctl start mongod

# Or if using MongoDB Atlas, update MONGODB_URI in .env
```

### Phone Number Already Registered
**Solution:** Each phone number can only be used once. Try a different number or login instead.

### Port Already in Use
**Error:** `Error: listen EADDRINUSE: address already in use :::3000`
**Solution:**
```bash
# Change PORT in .env to a different port (e.g., 3001)
# Or kill the process using port 3000
lsof -ti:3000 | xargs kill -9
```

### Dependencies Installation Failed
**Solution:**
```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules and package-lock.json
rm -rf node_modules package-lock.json

# Reinstall
npm install
```

## 📝 API Endpoints

### Authentication
- `POST /register` - Register new patient
- `POST /login` - Login (phone for patient, email for admin/doctor)

### Doctor Management (Admin)
- `GET /doctors` - Get all doctors
- `POST /add-doctor` - Add new doctor
- `DELETE /doctor/:id` - Remove doctor

### Appointment Booking
- `POST /book-appointment` - Book new appointment

### Queue Management
- `GET /queue/:doctorId/:date` - Get queue for specific doctor and date
- `POST /next-patient` - Call next patient (doctor only)

## 🔒 Security Features

- ✅ Password hashing with bcrypt
- ✅ Phone number uniqueness validation
- ✅ Role-based access control
- ✅ Input validation (frontend + backend)
- ✅ MongoDB injection prevention

## 🎯 Testing

1. **Test Patient Registration:**
   - Phone: 9876543210
   - Password: test123

2. **Test Patient Login:**
   - Role: Patient
   - Phone: 9876543210
   - Password: test123

3. **Test Admin Functions:**
   - Create admin user in MongoDB (see above)
   - Login and add doctors
   - View doctor list

## 📚 Additional Notes

### Phone Number Format
- **Accepted:** `9876543210` (10 digits)
- **Rejected:** 
  - `98765 43210` (has space)
  - `+91-9876543210` (has country code)
  - `987654321` (only 9 digits)

### Future Enhancements
- SMS OTP verification
- Password reset via SMS
- Two-factor authentication
- International phone number support
- Email notifications for appointments

## 📞 Support

For issues or questions:
1. Check this README
2. Review error messages in browser console (F12)
3. Check server logs in terminal
4. Verify MongoDB is running

## 📄 License

This project is open source and available for modification and use.

---

**Version:** 2.0.0  
**Last Updated:** 2024  
**Maintainer:** Queue Management Team

**Happy Queue Managing! 🎉**
