const mongoose = require('mongoose');

const profileSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    cgpa: { type: Number, min: 0, max: 10 },
    aptitudeScore: { type: Number, min: 0, max: 10 },
    backlogs: { type: Number, default: 0 },
    certificationsCount: { type: Number, default: 0 },
    preferredDomain: String,
    predictedDomain: String,
    domainConfidences: [{ domain: String, confidence: Number, crs: Number }],
    explanation: String,
    careerTimeline: [String],
    salaryTrends: {
        entry: String,
        mid: String,
        senior: String
    },
    skillGaps: [{
        skill: String,
        importance: String,
        improvement: String
    }],
    roadmap: [String],
    placementProbability: Number,
    updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Profile', profileSchema);
