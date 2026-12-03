# SkillSync – Real-Time Skill Exchange & Collaboration Platform

SkillSync is a full-stack peer-to-peer skill exchange platform that connects students based on the skills they can teach and the skills they want to learn. Its core feature is a **complementary compatibility matching engine** that pairs users with mutual learning interests.

---

## Features

* **Skill Profile Management:** Create or access a student profile with a bio.
* **Offer & Want Lists:** Add skills you can teach (`OFFER`) and skills you want to learn (`WANT`).
* **Complementary Compatibility Matching:** Automatically calculates a percentage match score between users based on overlapping teaching and learning needs.
* **Collaboration Requests:** Send, accept, or reject skill-swap requests.
* **Ongoing Collaborations & Session Chat:** Track active collaborations and message partners in real time via Fetch API polling.

---

## Tech Stack

* **Frontend:** HTML5, CSS3, Vanilla JavaScript (Fetch API)
* **Backend:** Node.js, Express.js, CORS
* **Database:** MongoDB with Mongoose ODM

---

## Database Schema

* **Users:** Name, email, bio
* **Skills:** Normalized skill names
* **UserSkills:** Maps users to skills (`OFFER` or `WANT`)
* **Matches:** Stores calculated compatibility scores between users
* **Requests:** Tracks collaboration requests (`PENDING`, `ACCEPTED`, `REJECTED`)
* **Messages:** Stores session chat messages linked to accepted collaborations

---

## Screenshots

### Compatibility Matching & Skill Profile
![SkillSync Dashboard](screenshots/dashboard.png)
![skillSync Compatibility match](screenshots/compatibility-match.png)

### Ongoing Collaboration & Chat
![Collaboration Chat](screenshots/collaboration-chat.png)

---

## Project Structure

```text
skillsync/
├── backend/
│   ├── models/
│   │   ├── User.js
│   │   ├── Skill.js
│   │   ├── UserSkill.js
│   │   ├── Match.js
│   │   ├── Request.js
│   │   └── Message.js
│   ├── server.js
│   └── package.json
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── app.js
├── .gitignore
└── README.md