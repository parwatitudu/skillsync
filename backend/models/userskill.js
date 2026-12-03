const mongoose = require('mongoose');

const userSkillSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  skillId: { type: mongoose.Schema.Types.ObjectId, ref: 'Skill', required: true },
  type: { type: String, enum: ['OFFER', 'WANT'], required: true }
});

module.exports = mongoose.model('UserSkill', userSkillSchema);
