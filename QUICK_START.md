# ⚡ Quick Start Guide

Get your AI Calendar Voice Bot running in 5 minutes!

---

## 🎯 Prerequisites

- Node.js 18+ installed
- Google Account
- Chrome/Edge (Web Speech API support)

---

## 🚀 Installation Steps

### 1. Install Dependencies
```bash
npm install
```

### 2. Get API Keys

You need to set up 2 services:

#### A. Google Cloud Platform
1. Go to https://console.cloud.google.com/
2. Create a new project
3. Enable this API:
   - Calendar API
4. Create OAuth credentials → Get Client ID & Secret


#### B. Google Gemini AI
1. Go to https://makersuite.google.com/app/apikey
2. Create API key


### 3. Configure Environment

Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

Edit `.env` and add your credentials:


# OAuth credentials
GOOGLE_CLIENT_ID=xxx.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-xxx
GOOGLE_REDIRECT_URI=http://localhost:3001/api/auth/google/callback

# Gemini API key
GEMINI_API_KEY=AIzaxxx

PORT=3001
```

### 4. Run the Application

Start both frontend and backend:
```bash
npm run dev:full
```

Or run separately:

**Terminal 1** (Frontend):
```bash
npm run dev
```

**Terminal 2** (Backend):
```bash
npm run server
```

### 5. Open Application

Visit: http://localhost:5173

---

## 📱 First Use

1. **Connect Calendar**
   - Click "Connect Calendar" button
   - Sign in with Google
   - Grant permissions

2. **Try a Voice Command**
   - Click the microphone button
   - Say: "Schedule a test meeting tomorrow at 3 PM"
   - Check the on-screen response and your Google Calendar

---

## 🎤 Example Commands

### Creating Events
```
"Schedule a meeting tomorrow at 2 PM"
"Add dentist appointment on Monday at 10 AM"
"Create team standup next Friday at 9 AM"
```

### Checking Calendar
```
"What's on my calendar today?"
"Show me tomorrow's events"
"Check my schedule for next week"
```

---

## 🔧 Troubleshooting

### Port Already in Use
```bash
# Kill processes on ports 3001 or 5173
lsof -ti:3001 | xargs kill -9
lsof -ti:5173 | xargs kill -9
```

### Microphone Not Working
- Allow microphone permissions in browser
- Check browser settings
- Use Chrome or Edge (best compatibility)

### "API not enabled" Error
- Wait 2-3 minutes after enabling APIs
- Verify Calendar API is enabled in Google Cloud

### Authentication Fails
- Verify OAuth redirect URI is exact
- Check credentials are correctly copied
- Ensure you added your email as test user

---


---

## 🎯 Project Structure

```
project/
├── src/               # React frontend
│   ├── components/   # UI components
│   └── App.tsx       # Main app
├── server/           # Express backend
│   ├── routes/      # API endpoints
│   ├── controllers/ # Business logic
│   └── utils/       # Helper functions
└── .env             # Your credentials
```

---

## ✅ Success Checklist

- [ ] Installed dependencies
- [ ] Got Google Cloud credentials
- [ ] Got Gemini API key
- [ ] Configured `.env` file
- [ ] Started both servers
- [ ] Connected Google Calendar
- [ ] Tested voice command
- [ ] Event appeared in calendar


---

## 🎉 You're Ready!

Start talking to your calendar and enjoy the magic of AI! ✨

---

## 📊 What's Next?

- Try different voice commands
- Check the response accuracy
- Monitor API usage in Google Cloud Console
- Explore the code and customize it
- Deploy to production

---

**Happy building!** 🚀
