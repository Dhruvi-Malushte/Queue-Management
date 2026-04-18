const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
    name: String,
    age: Number,
    gender: String,
    contact: String,  // This field can store phone number
    phone: {          // NEW: Dedicated phone field for login
        type: String,
        sparse: true,  // Allows null but enforces uniqueness when present
        unique: true
    },
    email: {
        type: String,
        sparse: true,  // Makes email optional but unique when present
        unique: true
    },
    password: String,
    role: {
        type: String,
        enum: ["admin", "doctor", "patient"],
        default: "patient"
    }
}, {
    timestamps: true  // Adds createdAt and updatedAt fields
});

// Index for faster phone number lookups
userSchema.index({ phone: 1 });
userSchema.index({ email: 1 });

// Custom validation: patients must have phone, admin/doctor must have email
userSchema.pre('save', function(next) {
    if (this.role === 'patient') {
        if (!this.phone) {
            return next(new Error('Phone number is required for patients'));
        }
    } else if (this.role === 'admin' || this.role === 'doctor') {
        if (!this.email) {
            return next(new Error('Email is required for admin and doctor roles'));
        }
    }
    next();
});

module.exports = mongoose.model("User", userSchema);
