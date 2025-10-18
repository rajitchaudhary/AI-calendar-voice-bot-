# 🤖 AI Calendar Voice Bot

A quick note:
- For setup and first run, see `QUICK_START.md`.
- For a full architecture and feature overview, see `PROJECT_SUMMARY.md`.

A modern web application that lets you manage your Google Calendar using natural voice commands. Powered by AI and built with React, Express, and Google Cloud APIs.

## ✨ Features

- **Voice Recognition**: Speak naturally to create events or check your calendar
- **AI-Powered Understanding**: Uses Google Gemini AI to extract intent and event details
- **Conversational Replies**: Parser now returns a friendly `natural_reply`; backend composes human-like summaries
- **Calendar Integration**: Google Calendar create/query with OAuth2
- **Today’s Events Panel**: Dedicated, full-width panel showing only today’s items
- **Clean Response UI**: Combined “Request & Response” card shows what you said and the bot’s reply
- **Beautiful UI**: Modern, responsive design with smooth animations and fixed header
- **Real-time Processing**: Instant feedback and processing of voice commands

## 🛠️ Tech Stack

### Frontend
- React 18 with TypeScript
- Vite (Build tool)
- Tailwind CSS (Styling)
- Lucide React (Icons)
- Web Speech API (Speech recognition in browser)

### Backend
- Node.js + Express
- Google Gemini AI (Intent parsing with `natural_reply`)
- Google Calendar API

## 📋 Prerequisites

Before you begin, you need to obtain API keys and credentials from:

1. **Google Cloud Platform Account**
2. **Google Gemini API Key**

## 🔑 Getting API Keys

### 1. Google Cloud Platform Setup

#### A. Create a Google Cloud Project
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Click "Select a project" → "New Project"
3. Enter project name and click "Create"

#### B. Enable Required APIs
Enable the following APIs in your project:
1. Go to "APIs & Services" → "Library"
2. Search and enable:
   - **Google Calendar API**


#### D. Create OAuth 2.0 Client (for Calendar Access)
1. Go to "APIs & Services" → "Credentials"
2. Click "Create Credentials" → "OAuth client ID"
3. Configure consent screen if prompted:
   - User Type: External
   - Add app name, email, etc.
   - Add scopes: `calendar`, `calendar.events`
4. Application type: "Web application"
5. Name: "AI Calendar Voice Bot"
6. Authorized redirect URIs: `http://localhost:3001/api/auth/google/callback`
7. Click "Create"
8. Copy the **Client ID** and **Client Secret**

### 2. Google Gemini API Key
1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Click "Get API Key" or "Create API Key"
3. Select your Google Cloud project (or create new)
4. Copy the generated API key


## 🔐 Managing API Keys and Environment Variables

Use the provided `.env.example` as a template and create a `.env` file at the project root.

### Required variables

```env
# Google OAuth (for Calendar API)
GOOGLE_CLIENT_ID=your_client_id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your_client_secret
GOOGLE_REDIRECT_URI=http://localhost:3001/api/auth/google/callback

# Gemini (intent parsing)
GEMINI_API_KEY=your_gemini_api_key

# Server (optional overrides)
PORT=3001
CORS_ORIGIN=http://localhost:5173
```

### Steps
- **Copy the template**: `cp .env.example .env`
- **Fill in values** from Google Cloud Console and Google AI Studio.
- **Do not commit** `.env` (already covered by `.gitignore`).
- You can create environment-specific files (e.g., `.env.local`). Consider adding `.env.*` to `.gitignore` for extra safety.

### How the server reads env
- `server/server.js` loads `../.env` at startup using `dotenv`. No extra action required.

### Verify configuration
- Start backend and visit: `GET http://localhost:3001/api/auth/debug`
- You should see a JSON with an `authUrl` and the presence of selected env vars.


## 🚀 Installation

1. **Clone the repository** (if applicable)
   ```bash
   cd project
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**

   Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```

   Update `.env` with your credentials:
   ```env
  

   # Google OAuth
   GOOGLE_CLIENT_ID=your_client_id.apps.googleusercontent.com
   GOOGLE_CLIENT_SECRET=your_client_secret
   GOOGLE_REDIRECT_URI=http://localhost:3001/api/auth/google/callback

   # Gemini API
   GEMINI_API_KEY=your_gemini_api_key
   
   # Optional (backend)
   PORT=3001
   CORS_ORIGIN=http://localhost:5173
   ```

## 🎯 Running the Application

### Development Mode

**Option 1: Run both servers together**
```bash
npm run dev:full
```

**Option 2: Run separately**

Terminal 1 (Frontend):
```bash
npm run dev
```

Terminal 2 (Backend):
```bash
npm run server
```

The application will be available at:
- Frontend: `http://localhost:5173`
- Backend: `http://localhost:3001`

### Production Build
```bash
npm run build
npm run preview
```

## 📱 Usage

1. **Connect Google Calendar**
   - Click "Connect Calendar" button
   - Sign in with your Google account
   - Grant calendar permissions
   - Copy the tokens displayed

2. **Create Events**
   - Click the microphone button
   - Say: "Schedule a meeting with the design team this Friday at 3 PM"
   - Listen to the confirmation

3. **Query Calendar**
   - Click the microphone button
   - Say: "What's on my calendar tomorrow?"
   - You’ll see a combined card showing your request and the response
   - “Today’s Events” panel shows only items for the current day

## 🎤 Example Voice Commands

### Creating Events
- "Schedule a meeting tomorrow at 2 PM"
- "Add dentist appointment on Monday at 10 AM"
- "Create a team standup event next Friday at 9 AM"
- "Book a lunch meeting this Thursday at noon"

### Querying Events
- "What's on my calendar today?"
- "Show me tomorrow's events"
- "What do I have scheduled for next week?"
- "Check my calendar for Friday"

## 🗂️ Project Structure

```
project/
├── src/                          # Frontend React app
│   ├── components/
│   │   ├── VoiceRecorder.tsx      # Voice input component
│   │   ├── ResponseDisplay.tsx     # Transcript + response + events
│   │   ├── TodayEventsPanel.tsx    # Shows only today's events
│   │   ├── GoogleAuthButton.tsx    # OAuth button
│   │   └── AudioPlayer.tsx         # (Optional) TTS playback helper
│   ├── App.tsx                   # Main app component
│   └── index.css                 # Global styles
│
├── server/                       # Backend Express app
│   ├── server.js                 # Main server file
│   ├── routes/
│   │   ├── voiceRoutes.js       # Voice processing routes
│   │   └── authRoutes.js        # OAuth routes
│   ├── controllers/
│   │   └── voiceController.js   # Voice logic
│   └── utils/
│       ├── geminiIntentParser.js # AI intent parsing (+ natural_reply)
│       ├── googleCalendar.js    # Calendar operations
│       └── auth.js              # OAuth helpers
│
└── .env                          # Environment variables (local, not committed)
```

## 🧭 Architecture Overview

```mermaid
flowchart LR
  A[User Voice] --> B[Frontend React]
  B -->|Text (Web Speech API)| C[/POST /api/voice/process/]
  C --> D[Intent Parser (Gemini)]
  C --> E[Google Calendar API]
  D --> C
  E --> C
  C -->|JSON {transcription, intent, responseText, events}| B

  subgraph Frontend
    B1[VoiceRecorder.tsx]
    B2[ResponseDisplay.tsx]
    B3[TodayEventsPanel.tsx]
  end

  subgraph Backend
    C1[Express Server]
    C2[voiceController.js]
    C3[geminiIntentParser.js]
    C4[googleCalendar.js]
    C5[auth.js]
  end
```

## 🔌 API Endpoints

- **POST** `/api/voice/process`
  - Body: `{ text: string, tokens: object | string }`
  - Returns: `{ transcription, intent, responseText, calendarData }`
  - Behavior: Creates events when `intent.intent === 'create_event'` or summarizes events when `intent.intent === 'query_event'`.

- **POST** `/api/voice/events`
  - Body: `{ userTokens, startDate?: YYYY-MM-DD, endDate?: YYYY-MM-DD }`
  - Returns: `{ calendarData: { events: [...], message } }`

- **GET** `/api/auth/google`
  - Redirects to Google OAuth consent screen.

- **GET** `/api/auth/google/callback`
  - Handles OAuth redirect to exchange `code` for tokens.

- **GET** `/api/auth/debug`
  - Returns JSON with the generated auth URL and selected env values (for debugging).

## 🔄 Request/Response Flow

- **Record** with `VoiceRecorder.tsx` (browser Web Speech API) and send text to backend.
- **Parse** intent via `geminiIntentParser.js` which also yields a friendly `natural_reply`.
- **Act** via `googleCalendar.js` to create or fetch events.
- **Respond** from `voiceController.js` with a conversational `responseText` and `calendarData`.
- **Render** in the UI:
  - `ResponseDisplay.tsx` shows a combined “Request & Response” card and a polished “Calendar Events” grid.
  - `TodayEventsPanel.tsx` shows only today’s events (all-day and timed).

## 🧹 Current UI and Cleanup

- **Removed**: “Upcoming Events” section from the main page UI.
- **Likely unused components** (safe to remove if you’re not using TTS playback):
  - `src/components/UpcomingEventsPanel.tsx`
  - `src/components/TasksPanel.tsx`
  - `src/components/AudioPlayer.tsx`

> Note: These files are present but not imported in `src/App.tsx`. Delete them if not needed.


## 🐛 Troubleshooting

### Microphone Access Denied
- Ensure browser has microphone permissions
- Check browser settings for site permissions



### Speech Recognition Fails
- Use a supported browser (Chrome recommended)
- Check internet connection
- Ensure microphone permissions are granted in the browser

### Calendar Events Not Created
- Verify Calendar API is enabled
- Check OAuth scopes include calendar access
- Ensure user granted calendar permissions

## 🗄️ Data Storage

No application database is used in the current setup. Google Calendar is the source of truth. OAuth tokens are provided by the user and stored locally in the browser for convenience.

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a pull request

## 📄 License

MIT License - feel free to use this project for personal or commercial purposes.

## 🙏 Acknowledgments

- Google Calendar API
- Google Gemini for AI-powered intent parsing
- React and Vite teams for excellent tools

## 📞 Support

For issues or questions:
1. Check the troubleshooting section
2. Review API documentation
3. Open an issue on GitHub

---

Built with ❤️ using modern web technologies
