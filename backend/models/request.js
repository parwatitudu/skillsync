const mongoose = require('mongoose');

const requestSchema = new mongoose.Schema({
  senderId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  receiverId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: { type: String, enum: ['PENDING', 'ACCEPTED', 'REJECTED'], default: 'PENDING' },
  offeredSkill: { type: String, required: true },
  requestedSkill: { type: String, required: true }
}, { timestamps: true });

module.exports = mongoose.model('Request', requestSchema);