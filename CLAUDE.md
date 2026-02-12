# CLAUDE.md — MatchPoint

## Project Overview

MatchPoint is a React/TypeScript prototype of a tennis sports management and community platform. It serves as a centralized hub for court reservations, coach booking, team management (USTA leagues), community features, and club account integration.

The entire application currently lives in a **single component file** (`remixed-9c1cf4c3.tsx`, ~1,750 lines). There is no backend, build system, or test infrastructure — this is a high-fidelity UI prototype.

## Repository Structure

```
Maddylou/
├── CLAUDE.md                     # This file
└── remixed-9c1cf4c3.tsx          # Single React component (entire app)
```

## Tech Stack

- **React** with hooks (`useState`)
- **TypeScript** (TSX)
- **Tailwind CSS** for all styling
- **Lucide React** for icons

No package.json, build config, or dependency lockfile exists. The component is designed to be integrated into a larger React project with these dependencies installed.

## Architecture

### Single Component: `MatchPoint`

Exported as `export default function MatchPoint()`. Uses tab-based navigation with five sections:

| Tab | Purpose |
|-----|---------|
| **Courts** | Court finder/discovery with location search, filtering, save/favorite |
| **Captain Corner** | USTA team management, club connections |
| **Coach Corner** | Coach search, booking with calendar sync, reviews |
| **Community** | Social feed — posts, events, questions, likes/comments |
| **My Play** | Player dashboard — quick book, saved courts, activity feed |

### State Management

All state is local via `useState` hooks. Key state variables:

- `userTier` — `'guest' | 'free' | 'premium'` controls feature access
- `activeTab` — current navigation tab
- `selectedCourt`, `selectedCoach` — modal detail views
- `connectedClubs`, `savedCourts` — user data collections

### User Tiers

| Tier | Price | Access |
|------|-------|--------|
| Guest | — | View-only, limited listings |
| Free | $0/mo | Basic features, save courts |
| Premium | $9.99/mo | Full access, community posting, advanced filters |

### Data

All data is **mock/hardcoded** within the component (courts, coaches, teams, community posts). No API calls or external data fetching.

## Code Conventions

- **Functional component** with hooks only (no class components)
- **Tailwind CSS** exclusively — no CSS files or CSS-in-JS
- **Responsive design** via Tailwind breakpoints (`md:grid-cols-2`, `md:grid-cols-3`)
- **Modal pattern**: overlay divs with fixed positioning and backdrop blur
- **Color scheme**: green for primary actions, blue for secondary, yellow for alerts; gradient backgrounds (`from-green-500 to-blue-500`)
- **Conditional rendering** based on `userTier` and `activeTab`
- **`alert()`** calls as placeholders for real form submission handlers

## Build & Test

No build system, test framework, linter, or CI/CD is configured. To use this component:

1. Place it in a React + TypeScript project with Tailwind CSS configured
2. Install dependencies: `react`, `lucide-react`, `tailwindcss`
3. Import and render `<MatchPoint />`

## Development Notes

- The single-file architecture means all changes happen in `remixed-9c1cf4c3.tsx`
- When refactoring, natural extraction boundaries are the five tab sections and their associated modals
- Club integration supports: CourtReserve, PlayYourCourt, ClubSpark, TennisBookings, Club Automation, Custom
- Calendar sync targets: Google, Apple, Outlook, iCal
