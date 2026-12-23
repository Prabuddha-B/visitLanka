# Changelog

All notable changes to VisitLanka are documented in this file.

The format is inspired by [Keep a Changelog](https://keepachangelog.com/),
with version numbers following [Semantic Versioning](https://semver.org/).

---

## [Final project update] — 2026-12-23

Development concluded with the following changes after VisitLanka 2.0.

- Added the interactive Sigiriya 3D tour and a single animated grid/list control.
- Linked to official visitor information, clarified weather estimates and replaced simulated ticket confirmations with locally saved visit plans.
- Replaced sample contact and team information with developer details, a feature gallery and an email draft form.

## [2.0.0] — VisitLanka 2.0

### Added

#### Destination Discovery
- Debounced search with photographic autocomplete suggestions.
- Multi-category, country and region filtering.
- Saved-only destination filtering.
- Alphabetical and recommended sorting.
- Responsive grid and list views.
- Shareable search URLs with browser history support.

#### Travel Studio
- Interactive multi-day itinerary planning.
- Persistent destination wishlist.
- Drag-and-drop and keyboard-based stop reordering.
- Arrival times, visit durations and personal notes.
- Interactive Leaflet maps with numbered markers.
- Synchronized itinerary visualization.
- Fullscreen map experience.

#### Weather Intelligence
- Open-Meteo weather integration.
- Current weather conditions and five-day forecasts.
- Date-matched itinerary forecasts.
- Weather response caching and request deduplication.
- Retry, cancellation and unavailable-data handling.

#### Travel Journal
- Photographic itinerary preview.
- A4 print layouts and browser PDF export.
- Versioned JSON itinerary export.
- Validated JSON import with replacement confirmation.
- Google Maps destination links.

#### User Experience
- Floating navigation with animated active states.
- Interactive search popover.
- Responsive mobile navigation drawer.
- Wishlist notification badges.
- Keyboard shortcuts and focus restoration.
- Light and dark interface refinements.

#### Engineering
- Incremental TypeScript integration.
- Redux Toolkit and React Redux state management.
- Browser-based itinerary persistence.
- Automated Vitest regression testing.
- Chrome DevTools Protocol navigation verification.
- Type checking and automated testing in CI.

### Changed

- Expanded the original recommendation website into an interactive
  travel discovery and itinerary planning application.
- Redesigned destination cards and detail panels.
- Refined the visual identity and responsive layouts.
- Extended the multi-page Vite architecture.
- Improved repository organization and technical documentation.
- Introduced lazy loading for optional application modules.

### Fixed

- Search heading and navigation overlap.
- Narrow-screen layout clipping.
- Modal keyboard focus and restoration.
- Invalid stored itinerary dates.
- Failure handling for unavailable external services.
- Responsive navigation spacing and search panel positioning.

### Performance

- Reduced initial planner JavaScript from 141.6 kB to 97.2 kB
  (gzipped) during performance optimization.
- Achieved a 31.4% reduction in initial planner bundle size.
- Optimized image loading and optional component initialization.
- Reduced redundant weather requests through response caching.

### Verification

- 31 automated tests passed across four test suites.
- TypeScript validation passed.
- Production build passed.
- Navigation verified across six viewport widths and both themes.

---

## [1.0.0] — Island Atlas

The initial public release of VisitLanka, developed from the IBM
JavaScript Programming Essentials final project.

### Added

- Cinematic Sri Lankan destination homepage.
- Scroll-driven storytelling featuring Sigiriya, Ella,
  Mirissa and Yala.
- Interactive island atlas and destination timeline.
- Destination recommendation engine.
- Beach, temple, country and city searches.
- Destination imagery and local time displays.
- About and Contact pages.
- Interactive photography gallery.
- Light and dark themes.
- Responsive layouts.
- Reduced-motion support.
- GitHub Actions deployment to GitHub Pages.

### Technologies

- React
- JavaScript
- Vite
- Tailwind CSS
- GSAP and ScrollTrigger
- Lenis

---

[Final project update]: https://github.com/Prabuddha-B/visitLanka/compare/ec05dfb6f019f10a6859cbd6ac7fd18e2a3333eb...b40499dea6553573de85ba43eaccd130c364d0ce
[2.0.0]: https://github.com/Prabuddha-B/visitLanka/commit/ec05dfb6f019f10a6859cbd6ac7fd18e2a3333eb
[1.0.0]: https://github.com/Prabuddha-B/visitLanka/releases/tag/v1.0.0
