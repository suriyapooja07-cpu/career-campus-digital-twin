const mongoose = require('mongoose');
const { Schema } = mongoose;

const FacultySchema = new Schema(
  {
    name:       { type: String, required: true, trim: true },
    email:      { type: String, required: true, unique: true, lowercase: true, trim: true },
    password:   { type: String, required: true },
    department: { type: String, trim: true },
    college:    { type: String, trim: true },
    role:       { type: String, default: 'faculty' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Faculty', FacultySchema);
