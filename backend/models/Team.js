const mongoose = require('mongoose');
const { Schema } = mongoose;

const TaskSchema = new Schema(
  {
    title:       { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    assignedTo:  { type: Schema.Types.ObjectId, ref: 'Student' },
    status: {
      type: String,
      enum: ['todo', 'in-progress', 'done'],
      default: 'todo',
    },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const MemberSchema = new Schema(
  {
    student:  { type: Schema.Types.ObjectId, ref: 'Student', required: true },
    role:     { type: String, trim: true },
    joinedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const TeamSchema = new Schema(
  {
    projectId: { type: Schema.Types.ObjectId, ref: 'Project' },
    name:      { type: String, trim: true },
    members:   { type: [MemberSchema], default: [] },
    strengthScore: { type: Number, default: 0 },
    missingSkills: { type: [String], default: [] },
    tasks: { type: [TaskSchema], default: [] },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Team', TeamSchema);
