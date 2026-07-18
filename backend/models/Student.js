const mongoose = require('mongoose');
const { Schema } = mongoose;

const skillField = { type: Number, min: 0, max: 5, default: 0 };

const StudentSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: false },
    name:   { type: String, required: true, trim: true },
    email:  { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    registerNumber: { type: String, trim: true },
    department: { type: String, trim: true },
    year: { type: Schema.Types.Mixed },
    college: { type: String, trim: true },

    technicalSkills: {
      python:          skillField,
      java:            skillField,
      cCpp:            skillField,
      javascript:      skillField,
      html:            skillField,
      css:             skillField,
      react:           skillField,
      nodejs:          skillField,
      flask:           skillField,
      django:          skillField,
      express:         skillField,
      mysql:           skillField,
      mongodb:         skillField,
      postgresql:      skillField,
      machineLearning: skillField,
      deepLearning:    skillField,
      nlp:             skillField,
      computerVision:  skillField,
      dataAnalytics:   skillField,
      git:             skillField,
      github:          skillField,
      docker:          skillField,
      firebase:        skillField,
      aws:             skillField,
    },

    softSkills: {
      leadership:     skillField,
      communication:  skillField,
      presentation:   skillField,
      teamwork:       skillField,
      problemSolving: skillField,
    },

    learningGoals: { type: [String], default: [] },

    githubUrl:   { type: String, trim: true },
    linkedinUrl: { type: String, trim: true },
    resumeUrl:   { type: String, trim: true },

    certificates: [
      {
        name:     { type: String, trim: true },
        url:      { type: String, trim: true },
        issuedBy: { type: String, trim: true },
        date:     { type: Date },
      },
    ],

    teamHistory: [
      {
        teamId:    { type: Schema.Types.ObjectId, ref: 'Team' },
        projectId: { type: Schema.Types.ObjectId, ref: 'Project' },
        role:      { type: String, trim: true },
      },
    ],

    role: { type: String, default: 'student' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Student', StudentSchema);
