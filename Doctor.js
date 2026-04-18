const mongoose = require("mongoose");

const doctorSchema = new mongoose.Schema({
    name: String,
    specialization: String,
    email: { type: String, default: "" }
});

module.exports = mongoose.model("Doctor", doctorSchema);