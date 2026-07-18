const mongoose = require('mongoose');
const { Schema } = mongoose;

const InvitationSchema = new Schema(
  {
    fromStudent: { type: Schema.Types.ObjectId, ref: 'Student', required: true },
    toStudent:   { type: Schema.Types.ObjectId, ref: 'Student', required: true },
    projectId:   { type: Schema.Types.ObjectId, ref: 'Project' },
    teamId:      { type: Schema.Types.ObjectId, ref: 'Team' },

    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected'],
      default: 'pending',
    },

    message:           { type: String, trim: true },
    compatibilityScore: { type: Number },
    matchingSkills:    { type: [String], default: [] },
    missingSkills:     { type: [String], default: [] },
    reason:            { type: String, trim: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Invitation', InvitationSchema);
