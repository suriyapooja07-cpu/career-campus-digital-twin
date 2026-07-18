const mongoose = require('mongoose');
const { Schema } = mongoose;

const MessageSchema = new Schema({
  teamId:    { type: Schema.Types.ObjectId, ref: 'Team', required: true, index: true },
  sender:    { type: Schema.Types.ObjectId, ref: 'Student', required: true },
  content:   { type: String, required: true, trim: true },
  timestamp: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Message', MessageSchema);
