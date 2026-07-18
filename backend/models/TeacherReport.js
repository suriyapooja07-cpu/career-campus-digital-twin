const mongoose = require('mongoose');

const teacherReportSchema = new mongoose.Schema({
    teacherId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    department: String,
    year: String,
    college: String,
    analytics: mongoose.Schema.Types.Mixed,
    recommendations: [String],
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('TeacherReport', teacherReportSchema);
