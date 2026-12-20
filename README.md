# ConnectHub – Real-Time Video Meeting Application

A browser-based video conferencing application built using React, Node.js, Socket.IO, and WebRTC. 
ConnectHub allows users to create meetings, invite participants through shared links, communicate through real-time video/audio calls, share screens, and chat during meetings.
<p align="center">
  <img src="frontend/public/connectHub.png" alt="ConnectHub Logo" width="400" />
</p>

🌐 **Live Demo**: https://connecthubb-1rma.onrender.com  

💻 **GitHub Repository:** https://github.com/muktijain/ConnectHub

## Features

- **User Authentication:** Sign up and sign in.
- **Meeting Management:** Create meetings and view meeting history.
- **Shareable Meeting Links:** Invite participants using a meeting link.
- **Join with Meeting Code:** Enter a meeting code on the home page to join a meeting directly, without needing the full link.
- **Call Duration Timer:** See how long the meeting has been running with a live timer during the call.
- **Pre-Meeting Preview:** Test camera and microphone before joining.
- **Real-Time Video & Audio:** Communicate through browser-based video calls.
- **Screen Sharing:** Share desktop screens with a presentation layout for viewers.
- **Camera Switching:** Switch between front and back cameras on supported mobile devices.
- **In-Meeting Chat:** Exchange messages during meetings, including messages sent before late participants join.
- **Responsive Design:** Works across desktop and mobile devices.

## Tech Stack

| Component | Technologies |
| :--- | :--- |
| **Frontend** | React 19, React Router 7, Material UI, Font Awesome |
| **HTTP Requests** | Axios |
| **Real-Time Communication** | Socket.IO Client |
| **Backend** | Node.js, Express 5, Socket.IO, CORS, bcrypt, dotenv |
| **Database** | MongoDB, Mongoose |
| **Video & Audio** | WebRTC |
| **NAT Traversal** | Google STUN Server |
| **Hosting** | Render |

## Project Structure

```text
ConnectHub/
├── backend/
│   ├── controllers/
│   │   ├── socketManager.js
│   │   └── users.controller.js
│   ├── models/
│   │   ├── meeting.model.js
│   │   └── users.model.js
│   ├── routes/
│   │   └── users.route.js
│   ├── .env
│   ├── .gitignore
│   ├── index.js
│   ├── package-lock.json
│   └── package.json
│
└── frontend/
    ├── public/
    ├── src/
    │   ├── components/
    │   │   └── navbar.jsx
    │   ├── contexts/
    │   │   └── AuthContext.jsx
    │   ├── pages/
    │   │   ├── Authentication.jsx
    │   │   ├── history.jsx
    │   │   ├── Home.jsx
    │   │   ├── LandingPage.jsx
    │   │   └── videoMeet.jsx
    │   ├── styles/
    │   │   ├── history.css
    │   │   └── videoMeet.module.css
    │   ├── utils/
    │   │   └── withAuth.jsx
    │   ├── App.css
    │   └── App.js
    └── package.json

## How it works
 
1. Each participant joins a room through Socket.IO.
2. The server passes WebRTC offers, answers and ICE candidates between participants.
3. Audio and video then flow directly between browsers (peer to peer).
4. Chat and camera or screen status go through the server.
 
## Getting started
 
### Prerequisites
 
- Node.js and npm
- A MongoDB database (local or MongoDB Atlas)
 
### 1. Clone the repository
 
```bash
git clone https://github.com/muktijain/ConnectHub.git
cd ConnectHub
```
 
### 2. Set up the backend
 
```bash
cd backend
npm install
```
 
Create a `.env` file in `backend`:
 
```env
MONGO_URL=your_mongodb_connection_string
```
 
Start the server:
 
```bash
node index.js
```
 
### 3. Set up the frontend
 
In a second terminal, from the project root:
 
```bash
cd frontend
npm install
npm start   # use "npm run dev" if the project uses Vite
```
 
### 4. Point the app to your local servers
 
The URLs are currently set to the deployed app. For local development, change:
 
- `serverUrl` in the frontend's `environment.js` to `http://localhost:5000`
- the CORS `origin` in the backend's `index.js` to your frontend URL
- the CORS `origin` in `controllers/socketManager.js` to the same URL
 
## Deployment on Render
 
- **Backend (Web Service):** build with `npm install`, start with `node index.js`, and set `MONGO_URL` under Environment.
- **Frontend (Static Site):** add a rewrite from `/*` to `/index.html` so that meeting links open directly.
 
## Known limitations
 
- Phone browsers can't share their screen.
- There is no TURN server, so calls may fail on some restricted networks.
- Every participant connects to every other one, so it suits small meetings.
- Active rooms and chat messages are kept in server memory and are lost on restart.
 
## Author
 
[muktijain](https://github.com/muktijain)
