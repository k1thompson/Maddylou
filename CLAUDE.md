# CLAUDE.md - MatchPoint Tennis Application

## Overview

MatchPoint is a React-based tennis management platform built as a single-file component (`remixed-9c1cf4c3.tsx`). It provides a comprehensive solution for tennis players to find courts, book coaches, manage teams, and connect with the tennis community.

## Project Structure

```
Maddylou/
├── CLAUDE.md                    # This file - AI assistant guide
└── remixed-9c1cf4c3.tsx         # Main React component (entire application)
```

This is a single-file React application, likely generated from a prototyping tool (v0, Bolt, or similar). All application logic, components, and mock data are contained in one TSX file.

## Tech Stack

- **Framework**: React 18+
- **Language**: TypeScript/TSX
- **Styling**: Tailwind CSS (utility classes)
- **Icons**: Lucide React
- **State Management**: React useState hooks (local state only)

## Application Architecture

### Main Component: `MatchPoint()`

The application is a single functional component with multiple sub-sections rendered conditionally based on the `activeTab` state.

### Key State Variables

| State | Type | Purpose |
|-------|------|---------|
| `userTier` | `'guest' \| 'free' \| 'premium'` | User subscription level |
| `activeTab` | `'courts' \| 'captain' \| 'coach' \| 'community' \| 'player'` | Current active tab |
| `selectedCourt` | `object \| null` | Currently selected court for details |
| `selectedCoach` | `object \| null` | Coach selected for booking |
| `connectedClubs` | `array` | List of connected tennis club accounts |
| `savedCourts` | `array` | User's favorite courts |
| `showLogin` | `boolean` | Login modal visibility |
| `showClubConnect` | `boolean` | Club connection modal visibility |

### Feature Tabs

1. **Court Finder** (`courts`)
   - Search tennis courts by location
   - Filter by public/premium
   - Save favorite courts
   - View court details and amenities

2. **Captain Corner** (`captain`)
   - USTA quick links and resources
   - Manage USTA teams
   - Connect club management systems (CourtReserve, ClubSpark, etc.)
   - View team records and schedules

3. **Coach Corner** (`coach`)
   - Browse tennis coaches
   - Filter by specialty, price, availability
   - View reviews and ratings
   - Book lessons with calendar sync

4. **Community** (`community`)
   - Social feed for tennis players
   - Post types: player searches, events, questions
   - Like and comment on posts
   - Premium features for direct messaging

5. **My Play** (`player`)
   - Quick book from connected clubs
   - View saved/favorite courts
   - Recent activity history
   - Personal dashboard

### User Tiers & Access Control

| Feature | Guest | Free | Premium |
|---------|-------|------|---------|
| View public courts | Yes | Yes | Yes |
| Save favorites | No | Yes | Yes |
| Book public courts | No | Yes | Yes |
| Book premium courts | No | No | Yes |
| Connect clubs | No | Yes | Yes |
| Community posting | No | Yes | Yes |
| Direct messaging | No | No | Yes |

## Data Structures

### Mock Data Objects

All data is currently mocked within the component:

- **`courts`**: Array of court objects with properties like `name`, `type`, `price`, `surface`, `amenities`
- **`coaches`**: Array of coach profiles with `rating`, `certifications`, `reviews`, `calendarSync`
- **`myTeams`**: USTA team data with `league`, `season`, `record`
- **`communityPosts`**: Social posts with `type`, `user`, `likes`, `comments`
- **`clubSystems`**: Supported club management platforms (CourtReserve, ClubSpark, etc.)

## Key Patterns & Conventions

### Component Rendering

- Conditional rendering based on `activeTab` and `userTier`
- Modals rendered at root level with portal-like patterns
- Event handlers defined as functions within the component

### Styling Conventions

- Tailwind CSS utilities exclusively (no custom CSS files)
- Responsive design using `md:` breakpoint prefix
- Color scheme: Green (`green-500/600`) as primary, Blue (`blue-500`) as secondary
- Gradient backgrounds: `bg-gradient-to-br from-green-50 to-blue-50`

### Event Handlers

```typescript
// Naming convention: handle{Action}
handleBookCourt(court)
handleBookCoach(coach)
handleSaveCourt(court)
handleConnectClub()
handleDisconnectClub(clubId)
handleSyncCalendar(calendarType)
```

## Development Guidelines

### When Adding Features

1. Add new state variables at the top of the `MatchPoint` component
2. Create handler functions before the `return` statement
3. Add UI in the appropriate tab section
4. Respect user tier access control patterns
5. Use existing Tailwind classes for consistent styling

### When Modifying Data

- Mock data arrays are defined after the state hooks
- Each data object has an `id` field for keying
- Add new properties to existing objects as needed

### Modal Pattern

```tsx
{showModal && (
  <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
       onClick={() => setShowModal(false)}>
    <div className="bg-white rounded-2xl p-6 max-w-md w-full"
         onClick={e => e.stopPropagation()}>
      {/* Modal content */}
    </div>
  </div>
)}
```

## Known Limitations

1. **Single File Architecture**: All code in one file makes large changes complex
2. **Mock Data Only**: No backend integration; all data is static
3. **No Persistence**: State resets on page refresh
4. **No Authentication**: User tier is simulated via buttons
5. **Alerts for Actions**: Uses browser `alert()` for feedback instead of toast notifications

## Future Development Considerations

- Extract into proper component structure
- Add state management (Redux, Zustand, or Context)
- Implement actual backend API integration
- Add authentication system
- Replace alerts with toast notifications
- Add form validation
- Implement responsive mobile design improvements

## Commands

This is a frontend-only React component. To run it:

1. It requires a React project setup with:
   - React 18+
   - Tailwind CSS configured
   - `lucide-react` package installed

2. Import and use the component:
   ```tsx
   import MatchPoint from './remixed-9c1cf4c3';
   // Render <MatchPoint /> in your app
   ```

## External Dependencies

```json
{
  "react": "^18.0.0",
  "lucide-react": "latest"
}
```

Icons used from Lucide:
- MapPin, Calendar, Clock, DollarSign, Users, Star, Search
- Lock, Trophy, UserCheck, ExternalLink, Download, Video, Award

## File Reference

- `remixed-9c1cf4c3.tsx:1-1752` - Complete application code
  - Lines 1-24: Imports and state initialization
  - Lines 26-92: Mock court data
  - Lines 94-170: Mock coach data
  - Lines 172-192: Mock team data
  - Lines 194-274: Mock community posts
  - Lines 276-326: Club systems configuration
  - Lines 328-418: Event handlers
  - Lines 420-1752: JSX rendering (UI components)
