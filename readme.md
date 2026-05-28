# 🧮 pracSlate

A brutally minimalist, offline-first calculation trainer designed specifically to eliminate cognitive friction for competitive exam aspirants (SSC CGL, Bank PO, RBI Grade B). 

pracSlate replaces generic flashcards with an algorithmic **Insight Engine** that actively teaches Vedic math tricks, compound fractions, and high-speed deduction methods precisely when your brain freezes.

## ✨ Core Features

* **The Insight Engine:** A dynamic tutoring algorithm that doesn't just give answers, but breaks down the exact mental stepping stones (Rule of 125, Base 50/100, Universal I-X-I Cross-Multiplication, Fractional Equivalents).
* **Block & Slate Minimalism:** Zero distractions. No gamification, no loud colors, no heavy animations. Just you, a digital chalk font, and the math.
* **Bulletproof Memory:** Auto-saves your session mid-tick. If you accidentally close the app or refresh the page, your exact question and timer are restored instantly.
* **100% Offline PWA:** Installable directly to your home screen. Powered by a Cache-First Service Worker, ensuring zero-latency loads without an internet connection.
* **Visual Ergonomics:** Features an invisible SVG paper-grain noise filter and digital ink font-smoothing to drastically reduce eye strain during long mock-test sessions.

## 🛠 Tech Stack

Built for maximum speed and zero dependencies:
* **Frontend:** Vanilla HTML5, CSS3 (Custom Variables & Flexbox), Vanilla JavaScript (ES6+).
* **Architecture:** Progressive Web App (PWA), Service Workers, `localStorage` API.
* **Audio:** Native Web Audio API for zero-latency haptic sound feedback.

## 🚀 Installation (Local Development)

Because pracSlate has zero external dependencies, running it locally is instant.

1. Clone the repository:
   \`\`\`bash
   git clone https://github.com/yourusername/pracSlate.git
   \`\`\`
2. Open the project folder.
3. Launch via a local server (e.g., VS Code Live Server extension) to ensure the Service Worker registers correctly.

## 📱 Installing on your Phone (PWA)

1. Navigate to the live hosted version of the app on your mobile browser.
2. Tap the browser menu (Share on iOS, 3-dots on Android).
3. Select **"Add to Home Screen"**.
4. Launch pracSlate directly from your app drawer. It will now run in full-screen standalone mode, completely offline.

## 📁 Project Structure

\`\`\`text
pracSlate/
├── assets/                # PWA Icons, SVG vectors, and local fonts
├── css/
│   ├── components.css     # UI modules (Insight Bulb, toggles)
│   ├── main.css           # Layouts, resets, and typography
│   └── variables.css      # Light/Dark mode color tokens
├── js/
│   ├── app.js             # Main initialization and DOM wiring
│   ├── calcPracEngine.js  # Math generation and trick tagging
│   ├── insightEngine.js   # Dynamic step-by-step tutoring logic
│   ├── state.js           # Session and UI state management
│   ├── storage.js         # localStorage wrapper for auto-saves
│   ├── stopwatch.js       # Infinite session timer engine
│   ├── timer.js           # Question-specific countdown engine
│   └── ui.js              # DOM manipulation and Audio API
├── index.html             # The single-page application structure
├── manifest.json          # PWA identity and configuration
└── sw.js                  # Service Worker for offline caching
\`\`\`