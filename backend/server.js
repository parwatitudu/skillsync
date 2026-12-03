const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const User = require('./models/user');
const Skill = require('./models/skill');
const UserSkill = require('./models/userskill');
const Match = require('./models/match');
const Request = require('./models/request');
const Message = require('./models/message');

const app = express();
app.use(cors());
app.use(express.json());

// Connect to local MongoDB
mongoose.connect('mongodb://127.0.0.1:27017/skillsync')
  .then(() => console.log('MongoDB Connected'))
  .catch(err => console.error('MongoDB connection error:', err));

// 1. Create or fetch user profile
app.post('/api/users', async (req, res) => {
  try {
    let user = await User.findOne({ email: req.body.email });
    if (!user) {
      user = await User.create(req.body);
    }
    res.json(user);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// 2. Add an OFFER or WANT skill for a user
app.post('/api/user-skills', async (req, res) => {
  try {
    const { userId, skillName, type } = req.body;
    const normalizedName = skillName.trim().toLowerCase();

    let skill = await Skill.findOne({ name: normalizedName });
    if (!skill) {
      skill = await Skill.create({ name: normalizedName });
    }

    const exists = await UserSkill.findOne({ userId, skillId: skill._id, type });
    if (!exists) {
      await UserSkill.create({ userId, skillId: skill._id, type });
    }

    res.json({ message: 'Skill added', skill });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Get skills for a user
app.get('/api/user-skills/:userId', async (req, res) => {
  try {
    const skills = await UserSkill.find({ userId: req.params.userId }).populate('skillId');
    res.json(skills);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 3. Find matching users and calculate compatibility score
app.get('/api/matches/:userId', async (req, res) => {
  try {
    const currentUserId = req.params.userId;
    const mySkills = await UserSkill.find({ userId: currentUserId }).populate('skillId');

    const myOffers = mySkills.filter(s => s.type === 'OFFER').map(s => s.skillId.name);
    const myWants = mySkills.filter(s => s.type === 'WANT').map(s => s.skillId.name);

    const otherUsers = await User.find({ _id: { $ne: currentUserId } });
    const matchResults = [];

    for (const other of otherUsers) {
      const theirSkills = await UserSkill.find({ userId: other._id }).populate('skillId');
      const theirOffers = theirSkills.filter(s => s.type === 'OFFER').map(s => s.skillId.name);
      const theirWants = theirSkills.filter(s => s.type === 'WANT').map(s => s.skillId.name);

      const iCanTeachThem = myOffers.filter(skill => theirWants.includes(skill));
      const theyCanTeachMe = theirOffers.filter(skill => myWants.includes(skill));

      const totalWanted = myWants.length + theirWants.length;
      const score = totalWanted > 0
        ? Math.round(((iCanTeachThem.length + theyCanTeachMe.length) / totalWanted) * 100)
        : 0;

      if (score > 0) {
        await Match.findOneAndUpdate(
          { userA: currentUserId, userB: other._id },
          { compatibilityScore: score },
          { upsert: true, new: true }
        );

        matchResults.push({
          user: other,
          compatibilityScore: score,
          iCanTeachThem,
          theyCanTeachMe
        });
      }
    }

    matchResults.sort((a, b) => b.compatibilityScore - a.compatibilityScore);
    res.json(matchResults);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 4. Send a collaboration request
app.post('/api/requests', async (req, res) => {
  try {
    const request = await Request.create(req.body);
    res.json(request);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Get incoming, outgoing, and accepted requests
app.get('/api/requests/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const requests = await Request.find({
      $or: [{ senderId: userId }, { receiverId: userId }]
    }).populate('senderId receiverId');
    res.json(requests);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 5. Accept or reject a request
app.patch('/api/requests/:requestId', async (req, res) => {
  try {
    const updated = await Request.findByIdAndUpdate(
      req.params.requestId,
      { status: req.body.status },
      { new: true }
    );
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// 6. Send and fetch collaboration messages
app.post('/api/messages', async (req, res) => {
  try {
    const msg = await Message.create(req.body);
    res.json(msg);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.get('/api/messages/:requestId', async (req, res) => {
  try {
    const messages = await Message.find({ requestId: req.params.requestId })
      .populate('senderId', 'name')
      .sort({ createdAt: 1 });
    res.json(messages);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = 5000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));