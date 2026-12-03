const API_URL = 'http://localhost:5000/api';
let currentUser = null;
let activeChatRequestId = null;
let chatInterval = null;

// 1. Profile Creation / Login
document.getElementById('profile-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const payload = {
    name: document.getElementById('user-name').value,
    email: document.getElementById('user-email').value,
    bio: document.getElementById('user-bio').value
  };

  const res = await fetch(`${API_URL}/users`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  currentUser = await res.json();
  document.getElementById('auth-section').classList.add('hidden');
  document.getElementById('dashboard').classList.remove('hidden');
  document.getElementById('welcome-msg').innerText = `Logged in as: ${currentUser.name} (${currentUser.email})`;

  refreshAll();
});

// 2. Add Skill
document.getElementById('skill-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const payload = {
    userId: currentUser._id,
    skillName: document.getElementById('skill-name').value,
    type: document.getElementById('skill-type').value
  };

  await fetch(`${API_URL}/user-skills`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  document.getElementById('skill-name').value = '';
  refreshAll();
});

// Load User Skills
async function loadSkills() {
  const res = await fetch(`${API_URL}/user-skills/${currentUser._id}`);
  const skills = await res.json();

  const offerList = document.getElementById('offer-list');
  const wantList = document.getElementById('want-list');
  offerList.innerHTML = '';
  wantList.innerHTML = '';

  skills.forEach(item => {
    const li = document.createElement('li');
    li.innerText = item.skillId.name;
    if (item.type === 'OFFER') offerList.appendChild(li);
    else wantList.appendChild(li);
  });
}

// 3. Load Matches
async function loadMatches() {
  const res = await fetch(`${API_URL}/matches/${currentUser._id}`);
  const matches = await res.json();
  const container = document.getElementById('matches-list');
  container.innerHTML = matches.length ? '' : '<p>No complementary matches yet. Add more skills!</p>';

  matches.forEach(m => {
    const div = document.createElement('div');
    div.className = 'match-item';
    div.innerHTML = `
      <span class="score-badge">${m.compatibilityScore}% Match</span>
      <strong>${m.user.name}</strong>
      <p style="font-size:0.85rem; margin: 0.4rem 0;">
        <b>You teach:</b> ${m.iCanTeachThem.join(', ') || 'None'} | 
        <b>You learn:</b> ${m.theyCanTeachMe.join(', ') || 'None'}
      </p>
      <button onclick="sendRequest('${m.user._id}', '${m.iCanTeachThem[0] || 'Skill'}', '${m.theyCanTeachMe[0] || 'Skill'}')">
        Send Collaboration Request
      </button>
    `;
    container.appendChild(div);
  });
}

// 4. Send Request
async function sendRequest(receiverId, offeredSkill, requestedSkill) {
  await fetch(`${API_URL}/requests`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      senderId: currentUser._id,
      receiverId,
      offeredSkill,
      requestedSkill
    })
  });
  alert('Collaboration request sent!');
  loadRequests();
}

// Load Requests & Ongoing Collaborations
async function loadRequests() {
  const res = await fetch(`${API_URL}/requests/${currentUser._id}`);
  const requests = await res.json();

  const reqContainer = document.getElementById('requests-list');
  const activeContainer = document.getElementById('active-collabs');
  reqContainer.innerHTML = '';
  activeContainer.innerHTML = '';

  requests.forEach(req => {
    const isReceiver = req.receiverId._id === currentUser._id;
    const partner = isReceiver ? req.senderId : req.receiverId;

    if (req.status === 'PENDING') {
      const div = document.createElement('div');
      div.className = 'req-item';
      div.innerHTML = `
        <strong>${partner.name}</strong> (${isReceiver ? 'Incoming' : 'Sent'})<br/>
        <small>Exchange: ${req.offeredSkill} ↔ ${req.requestedSkill}</small><br/><br/>
        ${isReceiver ? `
          <button class="accept-btn" onclick="updateRequest('${req._id}', 'ACCEPTED')">Accept</button>
          <button class="reject-btn" onclick="updateRequest('${req._id}', 'REJECTED')">Reject</button>
        ` : '<em>Awaiting response...</em>'}
      `;
      reqContainer.appendChild(div);
    } else if (req.status === 'ACCEPTED') {
      const div = document.createElement('div');
      div.className = 'req-item';
      div.innerHTML = `
        <strong>Partner: ${partner.name}</strong><br/>
        <small>Swapping: ${req.offeredSkill} ↔ ${req.requestedSkill}</small><br/><br/>
        <button onclick="openChat('${req._id}', '${partner.name}')">Open Collaboration Chat</button>
      `;
      activeContainer.appendChild(div);
    }
  });
}

// 5. Accept / Reject Request
async function updateRequest(requestId, status) {
  await fetch(`${API_URL}/requests/${requestId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status })
  });
  loadRequests();
}

// 6. Real-Time Chat via Fetch Polling
function openChat(requestId, partnerName) {
  activeChatRequestId = requestId;
  document.getElementById('chat-box').classList.remove('hidden');
  document.getElementById('chat-title').innerText = `Chat with ${partnerName}`;
  loadMessages();

  if (chatInterval) clearInterval(chatInterval);
  chatInterval = setInterval(loadMessages, 3000); // Poll every 3 seconds
}

async function loadMessages() {
  if (!activeChatRequestId) return;
  const res = await fetch(`${API_URL}/messages/${activeChatRequestId}`);
  const messages = await res.json();

  const container = document.getElementById('messages-container');
  container.innerHTML = messages.map(m => `
    <div class="msg"><strong>${m.senderId.name}:</strong> ${m.text}</div>
  `).join('');
  container.scrollTop = container.scrollHeight;
}

document.getElementById('message-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const input = document.getElementById('message-input');
  await fetch(`${API_URL}/messages`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      requestId: activeChatRequestId,
      senderId: currentUser._id,
      text: input.value
    })
  });
  input.value = '';
  loadMessages();
});

function refreshAll() {
  loadSkills();
  loadMatches();
  loadRequests();
}