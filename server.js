const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname)));

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/queueManagement";
mongoose.connect(MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true
}).then(() => console.log("MongoDB connected"))
  .catch(err => console.error("MongoDB connection error:", err));

// Import Models
const User = require("./models/User");
const Doctor = require("./models/Doctor");
const Appointment = require("./models/Appointment");

// ==================== AUTHENTICATION ROUTES ====================

// REGISTER (Phone-based for patients, Email-based for admin/doctor)
app.post("/register", async (req, res) => {
    try {
        const { name, age, gender, phone, email, contact, password, role } = req.body;
        const userRole = role || "patient";

        // Common validation
        if (!name || !age || !gender || !password) {
            return res.json({ success: false, message: "All fields are required" });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        if (userRole === "patient") {
            // Patient registration - phone required
            if (!phone) {
                return res.json({ success: false, message: "Phone number is required for patient registration" });
            }

            // Validate phone number format (10 digits)
            if (!/^\d{10}$/.test(phone)) {
                return res.json({ success: false, message: "Invalid phone number. Must be 10 digits" });
            }

            // Check if phone already exists
            const existingUser = await User.findOne({ phone });
            if (existingUser) {
                return res.json({ success: false, message: "Phone number already registered" });
            }

            const newUser = new User({
                name,
                age,
                gender,
                phone,
                contact: contact || phone,
                password: hashedPassword,
                role: "patient"
            });

            await newUser.save();

        } else if (userRole === "admin" || userRole === "doctor") {
            // Admin/Doctor registration - email required
            if (!email) {
                return res.json({ success: false, message: "Email is required for admin/doctor registration" });
            }

            // Basic email format validation
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                return res.json({ success: false, message: "Invalid email address" });
            }

            // Check if email already exists
            const existingUser = await User.findOne({ email });
            if (existingUser) {
                return res.json({ success: false, message: "Email already registered" });
            }

            const newUser = new User({
                name,
                age,
                gender,
                email,
                password: hashedPassword,
                role: userRole
            });

            await newUser.save();

        } else {
            return res.json({ success: false, message: "Invalid role specified" });
        }

        res.json({ success: true, message: "Registration successful!" });
    } catch (error) {
        console.error("Registration error:", error);
        res.json({ success: false, message: "Registration failed: " + error.message });
    }
});

// LOGIN (Phone for patients, Email for admin/doctor)
app.post("/login", async (req, res) => {
    try {
        const { phone, email, password, role } = req.body;

        if (!password || !role) {
            return res.json({ success: false, message: "Password and role are required" });
        }

        let user;

        // Route based on role
        if (role === "patient") {
            // Patient login - use phone number
            if (!phone) {
                return res.json({ success: false, message: "Phone number is required for patient login" });
            }

            // Validate phone format
            if (!/^\d{10}$/.test(phone)) {
                return res.json({ success: false, message: "Invalid phone number format" });
            }

            user = await User.findOne({ phone, role: "patient" });
            
            if (!user) {
                return res.json({ success: false, message: "Phone number not registered" });
            }
        } else {
            // Admin/Doctor login - use email
            if (!email) {
                return res.json({ success: false, message: "Email is required for admin/doctor login" });
            }

            user = await User.findOne({ email, role });
            
            if (!user) {
                return res.json({ success: false, message: "Email not found or role mismatch" });
            }
        }

        // Verify password
        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            return res.json({ success: false, message: "Incorrect password" });
        }

        // Return user data (excluding password)
        const userData = {
            _id: user._id,
            name: user.name,
            age: user.age,
            gender: user.gender,
            phone: user.phone,
            email: user.email,
            contact: user.contact,
            role: user.role
        };

        res.json({ success: true, user: userData });
    } catch (error) {
        console.error("Login error:", error);
        res.json({ success: false, message: "Login failed: " + error.message });
    }
});

// ==================== DOCTOR MANAGEMENT (ADMIN) ====================

// Get all registered doctor users (for admin approval)
app.get("/registered-doctors", async (req, res) => {
    try {
        const registeredDoctors = await User.find({ role: "doctor" }, "name email age gender createdAt");
        // Check which ones are already approved (have a Doctor record)
        const approvedDoctors = await Doctor.find({}, "email");
        const approvedEmails = approvedDoctors.map(d => d.email);
        const result = registeredDoctors.map(u => ({
            _id: u._id,
            name: u.name,
            email: u.email,
            age: u.age,
            gender: u.gender,
            createdAt: u.createdAt,
            approved: approvedEmails.includes(u.email)
        }));
        res.json(result);
    } catch (error) {
        console.error("Error fetching registered doctors:", error);
        res.json([]);
    }
});

// Approve a registered doctor (add to Doctor collection)
app.post("/approve-doctor/:userId", async (req, res) => {
    try {
        const user = await User.findById(req.params.userId);
        if (!user || user.role !== "doctor") {
            return res.json({ success: false, message: "Doctor user not found" });
        }
        // Check if already approved
        const existing = await Doctor.findOne({ email: user.email });
        if (existing) {
            return res.json({ success: false, message: "Doctor already approved" });
        }
        const { specialization } = req.body;
        const newDoctor = new Doctor({
            name: user.name,
            specialization: specialization || "General",
            email: user.email
        });
        await newDoctor.save();
        res.json({ success: true, message: "Doctor approved successfully" });
    } catch (error) {
        console.error("Error approving doctor:", error);
        res.json({ success: false, message: "Approval failed: " + error.message });
    }
});

// Revoke doctor approval (remove from Doctor collection)
app.delete("/revoke-doctor/:userId", async (req, res) => {
    try {
        const user = await User.findById(req.params.userId);
        if (!user) return res.json({ success: false, message: "User not found" });
        await Doctor.deleteOne({ email: user.email });
        res.json({ success: true, message: "Doctor approval revoked" });
    } catch (error) {
        console.error("Error revoking doctor:", error);
        res.json({ success: false, message: "Revoke failed: " + error.message });
    }
});

// Get all doctors
app.get("/doctors", async (req, res) => {
    try {
        const doctors = await Doctor.find();
        res.json(doctors);
    } catch (error) {
        console.error("Error fetching doctors:", error);
        res.json([]);
    }
});

// Add doctor
app.post("/add-doctor", async (req, res) => {
    try {
        const { name, specialization, email } = req.body;

        if (!name || !specialization) {
            return res.json({ success: false, message: "Name and specialization are required" });
        }

        const newDoctor = new Doctor({ name, specialization, email });
        await newDoctor.save();

        res.json({ success: true, message: "Doctor added successfully" });
    } catch (error) {
        console.error("Error adding doctor:", error);
        res.json({ success: false, message: "Failed to add doctor: " + error.message });
    }
});

// Delete doctor
app.delete("/doctor/:id", async (req, res) => {
    try {
        await Doctor.findByIdAndDelete(req.params.id);
        res.json({ success: true, message: "Doctor removed" });
    } catch (error) {
        console.error("Error deleting doctor:", error);
        res.json({ success: false, message: "Failed to delete doctor" });
    }
});

// ==================== APPOINTMENT BOOKING ====================

// Book appointment
app.post("/book-appointment", async (req, res) => {
    try {
        const { patientName, doctorId, doctorName, date, slot } = req.body;

        if (!patientName || !doctorId || !date || !slot) {
            return res.json({ success: false, message: "Missing required fields" });
        }

        // Check if slot is already booked
        const existingAppointment = await Appointment.findOne({
            doctorId,
            date,
            slot
        });

        if (existingAppointment) {
            return res.json({ success: false, message: "This slot is already booked" });
        }

        // Get the next token number for this doctor on this date
        const appointmentsToday = await Appointment.find({ doctorId, date });
        const token = appointmentsToday.length + 1;

        const newAppointment = new Appointment({
            patientName,
            doctorId,
            doctorName,
            date,
            slot,
            token,
            status: "Waiting"
        });

        await newAppointment.save();

        res.json({ success: true, message: "Appointment booked", token });
    } catch (error) {
        console.error("Error booking appointment:", error);
        res.json({ success: false, message: "Booking failed: " + error.message });
    }
});

// ==================== QUEUE MANAGEMENT ====================

// Get queue for a doctor on a specific date
app.get("/queue/:doctorId/:date", async (req, res) => {
    try {
        const { doctorId, date } = req.params;

        const appointments = await Appointment.find({ doctorId, date }).sort({ token: 1 });

        const serving = appointments.find(a => a.status === "Serving");
        const waiting = appointments.filter(a => a.status === "Waiting");
        const done = appointments.filter(a => a.status === "Done");

        res.json({ serving, waiting, done });
    } catch (error) {
        console.error("Error fetching queue:", error);
        res.json({ serving: null, waiting: [], done: [] });
    }
});

// Call next patient
app.post("/next-patient", async (req, res) => {
    try {
        const { doctorId, date } = req.body;

        // Mark current serving as done
        await Appointment.updateMany(
            { doctorId, date, status: "Serving" },
            { status: "Done" }
        );

        // Get next waiting patient
        const nextPatient = await Appointment.findOne({
            doctorId,
            date,
            status: "Waiting"
        }).sort({ token: 1 });

        if (nextPatient) {
            nextPatient.status = "Serving";
            await nextPatient.save();
            res.json({ success: true, message: "Next patient called", patient: nextPatient });
        } else {
            res.json({ success: true, message: "No more patients waiting" });
        }
    } catch (error) {
        console.error("Error calling next patient:", error);
        res.json({ success: false, message: "Failed to call next patient" });
    }
});

// ==================== START SERVER ====================

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`Phone-based authentication enabled for patients`);
});
