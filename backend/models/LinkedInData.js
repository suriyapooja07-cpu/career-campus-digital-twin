const mongoose = require('mongoose');

const linkedInDataSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    certificates: [{
        title: String,
        issuer: String,
        date: String,
        type: { type: String, enum: ['course', 'certification', 'hackathon', 'paper'] },
        credentialId: String,
        skills: [String]
    }],
    internships: [{
        role: String,
        company: String,
        duration: String,
        location: String,
        description: String,
        skills: [String]
    }],
    projects: [{
        title: String,
        description: String,
        skills: [String],
        link: String,
        date: String
    }],
    extractedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('LinkedInData', linkedInDataSchema);
