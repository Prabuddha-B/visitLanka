# VisitLanka — Technical Architecture

> Architecture, engineering decisions and implementation details for VisitLanka 2.0.

[← Back to README](../README.md) · [Live Application](https://prabuddha-b.github.io/visitLanka/)

---

## 1. System Overview

VisitLanka is a client-side travel discovery and itinerary planning application built using React, JavaScript and TypeScript.

The application follows a multi-page frontend architecture with shared components, centralized travel state, external API integration and browser-based persistence.

### Design objectives

- Deliver an immersive travel discovery experience.
- Support interactive itinerary planning without user registration.
- Maintain compatibility with static hosting.
- Separate application logic from presentation.
- Support responsive layouts and accessible interactions.
- Minimize infrastructure and maintenance requirements.

## 2. High-Level Architecture

```mermaid
flowchart TB
    subgraph Presentation
        A[Home]
        B[About]
        C[Contact]
        D[Travel Studio]
    end

    subgraph Application
        E[Shared React Components]
        F[Discovery Engine]
        G[Itinerary Management]
        H[Weather Service]
        I[Journal and Export]
    end

    subgraph State
        J[Redux Toolkit]
        K[Local Storage]
    end

    subgraph Data Sources
        L[Destination Catalogue]
        M[Open-Meteo]
        N[OpenStreetMap]
    end

    A --> E
    B --> E
    C --> E
    D --> G

    A --> F
    F --> L
    F --> J
    G --> J
    G --> I
    G --> H
    F --> H
    H --> M
    G --> N
    J <--> K
```

## 3. Application Structure

| Entry point | Responsibility |
|---|---|
| `index.html` | Cinematic homepage and destination discovery |
| `about.html` | Visual storytelling and photography gallery |
| `contact.html` | Contact interface |
| `planner.html` | Interactive itinerary planning workspace |

### Source organization

| Directory | Responsibility |
|---|---|
| `src/components/` | Shared interface components |
| `src/hooks/` | Animation and interaction behavior |
| `src/sections/` | Page-level presentation sections |
| `src/data/` | Application content |
| `src/styles/` | Shared styling |
| `src/travel/` | Travel domain logic and TypeScript components |
| `src/utils/` | Reusable utility functions |
| `scripts/` | Browser regression verification |

## 4. State Management

Redux Toolkit manages shared travel state, including saved destinations and itinerary information.

React component state handles temporary interface interactions such as search input, dialogs and navigation menus.

### State lifecycle

```mermaid
flowchart LR
    A[User Interaction] --> B[Redux Action]
    B --> C[Reducer]
    C --> D[Updated Store]
    D --> E[React Components]
    D --> F[Local Storage]
    F --> G[State Restoration]
    G --> D
```

### Persistence responsibilities

- Restore saved places across browser sessions.
- Preserve itinerary dates, destination order and notes.
- Validate stored travel information.
- Handle unreadable or unavailable browser storage.
- Maintain travel state across separate application pages.

User-generated travel information remains on the current browser and device unless explicitly exported.

## 5. Destination Discovery

The discovery engine processes the local destination catalogue using reusable filtering and sorting logic.

### Search pipeline

```mermaid
flowchart LR
    A[Search Input] --> B[Normalization]
    B --> C[Keyword Matching]
    C --> D[Combined Filters]
    D --> E[Sorting]
    E --> F[Rendered Results]
```

### Capabilities

- Case-insensitive keyword matching.
- Debounced search suggestions.
- Category and geographical filtering.
- Saved-only filtering.
- Grid and list presentation.
- Shareable URL parameters.
- Browser navigation and state restoration.

Filtering and sorting logic are separated from React presentation components to support independent testing.

### Key modules

- `discovery.ts`
- `useDiscovery.ts`
- `DiscoveryControls.tsx`
- `SearchBar.tsx`

## 6. Travel Studio

Travel Studio provides a workspace for building and managing multi-day itineraries.

### Core responsibilities

- Trip creation and editing.
- Day-based destination scheduling.
- Drag-and-drop and keyboard reordering.
- Arrival times and visit durations.
- Personal travel notes.
- Interactive map synchronization.
- Date-matched weather forecasts.

### Key modules

| Module | Responsibility |
|---|---|
| `Planner.tsx` | Planner entry and trip management |
| `Studio.tsx` | Interactive planning workspace |
| `Collection.tsx` | Saved destinations and collection interactions |
| `model.ts` | Travel state and domain logic |
| `storage.ts` | Browser persistence |
| `TripMap.tsx` | Interactive geographical visualization |
| `TripSummary.tsx` | Trip summary presentation |
| `coordinates.ts` | Destination coordinates |

### Mapping

Leaflet provides interactive map rendering using OpenStreetMap data.

Numbered markers represent itinerary stops. Connections between destinations illustrate their planned sequence and do not calculate road routes or travel times.

## 7. Weather Integration

Weather information is retrieved from the Open-Meteo Forecast API using destination coordinates.

```mermaid
sequenceDiagram
    participant UI as React Component
    participant WS as Weather Service
    participant C as Cache
    participant API as Open-Meteo

    UI->>WS: Request destination weather
    WS->>C: Check cached response

    alt Valid cached response
        C-->>WS: Return weather data
    else New request required
        WS->>API: Fetch forecast
        API-->>WS: Weather response
        WS->>WS: Validate and transform
        WS->>C: Store successful response
    end

    WS-->>UI: Display conditions and forecast
```

### Reliability mechanisms

- Typed API response handling.
- Thirty-minute response caching.
- Request deduplication and cancellation.
- Retry and stale-data handling.
- Explicit unavailable forecast states.
- Destination-local forecast date matching.

Weather service failures are handled independently of core itinerary functionality.

## 8. Travel Journal and Data Portability

The application provides two complementary export mechanisms.

| Format | Purpose |
|---|---|
| Print / PDF | Human-readable travel journal |
| JSON | Portable itinerary backup and restoration |

### JSON import workflow

```mermaid
flowchart TD
    A[Select JSON File] --> B[Validate File]
    B --> C{Valid Structure}
    C -->|No| D[Display Error]
    C -->|Yes| E[Validate Trip Data]
    E --> F{Valid Trip}
    F -->|No| D
    F -->|Yes| G[Preview Import]
    G --> H{Confirm Replacement}
    H -->|Yes| I[Update Travel State]
    H -->|No| J[Preserve Existing Trip]
```

Imported documents are validated before replacing existing itinerary information.

### Key modules

- `Journal.tsx`
- `ExportTools.tsx`
- `tripDocument.ts`
- `journal.css`

## 9. User Experience and Animation

The visual experience combines editorial typography, destination photography and scroll-driven interactions.

| Technology | Responsibility |
|---|---|
| GSAP | Animation orchestration |
| ScrollTrigger | Scroll-linked scenes |
| Lenis | Smooth scrolling |
| Tailwind CSS | Utility-based styling |
| CSS | Responsive layouts, themes and transitions |
| Lucide React | Interface iconography |

Accessibility considerations include keyboard navigation, visible focus states, dialog focus management and reduced-motion preferences.

## 10. Performance Optimization

Implemented optimizations include:

- Lazy loading of interactive maps and journal components.
- Deferred loading of optional functionality.
- Optimized image loading.
- Weather response caching.
- Transform-based animation.
- Removal of obsolete styles.

### Measured optimization

| Initial planner JavaScript | Gzipped size |
|---|---:|
| Before optimization | 141.6 kB |
| After optimization | 97.2 kB |
| Reduction | 31.4% |

These measurements were recorded during the production-readiness milestone. Bundle sizes may change with subsequent builds.

## 11. Testing Strategy

### Automated testing

Vitest verifies application logic across four domains.

| Domain | Tests |
|---|---:|
| Itinerary management | 11 |
| Destination discovery | 8 |
| Weather service | 6 |
| Document import and export | 6 |
| **Total** | **31** |

### Browser regression testing

The navigation verification script uses the Chrome DevTools Protocol to exercise responsive layouts and application interactions.

The following viewport widths were tested in both themes:

`320px` · `390px` · `768px` · `1024px` · `1366px` · `1920px`

### Verification commands

```bash
npm ci
npm run typecheck
npm run test:run
npm run build
npm run preview
```

### Additional browser checks

```bash
node scripts/navigation-check.mjs
```

The browser verification script currently assumes a default Windows installation of Google Chrome.

## 12. Deployment Architecture

GitHub Actions validates pull requests and automates production deployment to GitHub Pages.

```mermaid
flowchart TD
    A[Pull Request] --> B[Install Dependencies]
    B --> C[TypeScript Validation]
    C --> D[Automated Tests]
    D --> E[Production Build]
    E --> F{Main Branch Deployment}
    F -->|Yes| G[Upload Pages Artifact]
    G --> H[Deploy to GitHub Pages]
    F -->|No| I[Complete Validation]
```

| Configuration | Value |
|---|---|
| Runtime | Node.js 24 |
| Build tool | Vite |
| Output directory | `dist/` |
| Base path | `/visitLanka/` |
| Hosting | GitHub Pages |
| Workflow | `.github/workflows/pages.yaml` |

## 13. Architectural Decisions

| Decision | Rationale |
|---|---|
| React | Reusable components and interactive interfaces |
| Incremental TypeScript adoption | Stronger type safety while preserving existing JavaScript modules |
| Redux Toolkit | Predictable shared travel state |
| Browser-based persistence | Simple static deployment and account-free planning |
| Local destination catalogue | Predictable discovery without a dedicated API |
| External weather service | Forecast integration without maintaining weather infrastructure |
| Leaflet | Interactive geographical visualization |
| Native browser printing | PDF generation without an additional document-generation dependency |
| GitHub Pages | Automated static hosting through the existing repository |

## 14. Current Limitations

- Travel information is stored locally without account-based synchronization.
- Map connections do not provide road navigation.
- Weather information depends on external service availability.
- Destination discovery uses a curated catalogue.
- Contact functionality does not include a dedicated server-side messaging service.
- Browser regression testing currently focuses on Chrome.

---

[← Return to README](../README.md)
