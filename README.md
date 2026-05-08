# OmniTrip AI — Smart Travel Planning & Experience Engine

> Plan trips dynamically with AI-powered itineraries, real-time adaptive routing, visual inspiration matching, accessibility-first design, and seamless Google service integration.

![OmniTrip AI](https://img.shields.io/badge/Powered%20by-Google%20AI-blue?style=for-the-badge&logo=google)
![Next.js](https://img.shields.io/badge/Next.js-15-black?style=for-the-badge&logo=next.js)
![Firebase](https://img.shields.io/badge/Firebase-orange?style=for-the-badge&logo=firebase)

---

## 🎯 Chosen Vertical

**Travel Planning & Experience Engine** — A comprehensive AI-powered travel companion that generates personalized, accessible, day-by-day itineraries from natural language and visual inputs.

---

## 🧠 Approach & Logic

### Core Idea
OmniTrip merges three powerful concepts into a single engine:

1. **Context-Aware AI Planning** — Users describe their trip in natural language (budget, interests, accessibility needs) and Gemini AI generates a structured, realistic itinerary.
2. **Visual Inspiration Matching** — Users can upload photos (a cozy café, a mountain trail) and Gemini Vision analyzes the "vibe" to find matching experiences.
3. **Real-Time Adaptive Routing** — Plans change. "It started raining" or "I'm hungry" triggers Gemini to dynamically reroute the itinerary on the fly.

### Architecture

```
┌─────────────────────────────────────────────────┐
│                  Next.js App                     │
│  ┌─────────┐  ┌──────────────┐  ┌────────────┐ │
│  │ Landing  │  │  Plan Page   │  │ API Routes │ │
│  │  Page    │  │ (Map+Timeline│  │ (Server)   │ │
│  │ (Form)  │  │  +Detour)    │  │            │ │
│  └────┬────┘  └──────┬───────┘  └─────┬──────┘ │
│       │              │                │         │
│       ▼              ▼                ▼         │
│  ┌──────────────────────────────────────────┐   │
│  │          Google Services Layer           │   │
│  │  Gemini │ Maps │ Places │ Routes │ etc.  │   │
│  └──────────────────────────────────────────┘   │
│       │                                         │
│       ▼                                         │
│  ┌──────────────────────────────────────────┐   │
│  │            Firebase Backend              │   │
│  │   Auth  │  Firestore  │  Cloud Storage   │   │
│  └──────────────────────────────────────────┘   │
└─────────────────────────────────────────────────┘
```

---

## ✨ How The Solution Works

### User Flow

1. **Sign In** — User authenticates via Google Sign-In (Firebase Auth).
2. **Describe Trip** — User types a natural language prompt describing their dream trip (destination, duration, budget, interests, accessibility needs).
3. **Upload Inspiration (Optional)** — User uploads photos. Gemini Vision analyzes the vibe (architecture, scenery, atmosphere).
4. **Generate Itinerary** — Gemini creates a structured, day-by-day JSON itinerary with activities, costs, times, and accessibility notes.
5. **Explore on Map** — The itinerary is plotted on Google Maps with custom markers. Click any marker for a Street View preview.
6. **Real-Time Detour** — Click "Detour" and tell OmniTrip what changed ("It's raining", "I'm hungry"). Gemini adapts the plan instantly.
7. **Translate** — Click "Translate" on any activity to translate its description via Google Cloud Translation API.
8. **Sync to Calendar** — One click exports all activities as events to Google Calendar.
9. **Save Trip** — Trip is saved to Firestore for future reference.

---

## 🔗 Google Services Integrated (10 Services)

| # | Service | Purpose |
|---|---------|---------|
| 1 | **Gemini API (Text)** | Core reasoning engine for itinerary generation |
| 2 | **Gemini API (Vision)** | Analyzes uploaded inspiration images |
| 3 | **Google Maps JavaScript API** | Interactive map with Advanced Markers |
| 4 | **Google Street View** | Location previews for accessibility checking |
| 5 | **Google Places API (New)** | Fetches real-world POI data, ratings, and accessibility info |
| 6 | **Google Routes API** | Computes travel times and directions between stops |
| 7 | **Google Cloud Translation API** | Translates foreign place descriptions |
| 8 | **Google Calendar API** | Syncs itinerary events to user's calendar |
| 9 | **Firebase Authentication** | Google Sign-In for secure, frictionless login |
| 10 | **Firebase Firestore** | Stores saved trips and user data |
| 11 | **Firebase Cloud Storage** | Stores uploaded inspiration images |

---

## 🛠️ Tech Stack

- **Framework:** Next.js 15 (React, App Router)
- **Styling:** Vanilla CSS with CSS Custom Properties
- **AI:** Google Gemini 2.0 Flash
- **Maps:** Google Maps JavaScript API, Places API, Routes API
- **Auth & Backend:** Firebase (Auth, Firestore, Storage)
- **Font:** Inter & Outfit (Google Fonts)

---

## 🚀 Setup & Run

### Prerequisites
- Node.js 18+
- A Google Cloud Project with the following APIs enabled:
  - Generative Language API (Gemini)
  - Maps JavaScript API
  - Places API (New)
  - Routes API
  - Street View Static API
  - Cloud Translation API
  - Google Calendar API
- A Firebase project with Auth, Firestore, and Storage enabled

### Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd prompt-wars

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local
# Fill in your API keys in .env.local

# Run the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the app.

---

## 📁 Project Structure

```
prompt-wars/
├── app/
│   ├── api/
│   │   ├── generate-trip/route.js   # Gemini itinerary generation
│   │   ├── detour/route.js          # Real-time itinerary adaptation
│   │   ├── places/route.js          # Google Places proxy
│   │   ├── routes/route.js          # Google Routes proxy
│   │   └── translate/route.js       # Cloud Translation proxy
│   ├── plan/
│   │   ├── page.js                  # Trip planner dashboard
│   │   └── plan.module.css
│   ├── globals.css                  # Design system & theme
│   ├── layout.js                    # Root layout
│   ├── page.js                      # Landing page
│   └── page.module.css
├── components/
│   ├── Navbar.js                    # Navigation with auth
│   ├── TripForm.js                  # Multimodal input form
│   ├── ItineraryTimeline.js         # Day-by-day activity timeline
│   ├── MapDashboard.js              # Google Maps + Street View
│   ├── DetourModal.js               # Real-time adjustment modal
│   └── CalendarSync.js              # Google Calendar integration
├── context/
│   └── AuthContext.js               # Firebase Auth provider
├── services/
│   └── firebase.js                  # Firebase initialization
├── .env.example                     # Environment variable template
└── README.md
```

---

## ⚠️ Assumptions Made

1. Users have a Google account for Sign-In and Calendar integration.
2. API keys are configured in `.env.local` and never committed to the repository.
3. The Google Calendar sync uses an unverified OAuth app (expected for hackathon demos).
4. Trip dates are assumed to start from "today" when syncing to Calendar.
5. Gemini-generated coordinates are approximate; the Places API enriches them with real-world data.

---

## ♿ Accessibility

- Semantic HTML5 elements throughout
- ARIA labels on all interactive elements
- Focus-visible outlines for keyboard navigation
- High contrast text (WCAG AA)
- Screen reader friendly with `sr-only` utility class
- Responsive design for mobile, tablet, and desktop

---

## 🔒 Security

- All API keys stored in environment variables (`.env.local`)
- Server-side API routes prevent key exposure in the browser
- Firebase Security Rules enforce per-user data isolation
- No sensitive data stored in `sessionStorage` beyond trip JSON
- Input validation on all API endpoints

---

Built with ❤️ using **Google Antigravity**
