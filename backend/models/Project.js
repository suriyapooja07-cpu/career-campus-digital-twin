const mongoose = require('mongoose');
const { Schema } = mongoose;

const ProjectSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },

    domain: {
      type: String,
      enum: [
        'Artificial Intelligence',
        'Machine Learning',
        'Data Science',
        'Cybersecurity',
        'IoT',
        'Web Development',
        'Mobile App',
        'Cloud Computing',
        'Blockchain',
      ],
    },

    requiredSkills: { type: [String], default: [] },
    teamSize:       { type: Number, default: 4 },
    deadline:       { type: Date },

    createdBy: { type: Schema.Types.ObjectId, ref: 'Student' },

    status: {
      type: String,
      enum: ['open', 'closed', 'completed'],
      default: 'open',
    },

    teamId: { type: Schema.Types.ObjectId, ref: 'Team' },
    tags:   { type: [String], default: [] },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Project', ProjectSchema);
