# VisitLanka 2.0 · local release candidate

Use Node 24. Run npm ci, npm run typecheck, npm run test:run, npm run build and npm run preview. Open /visitLanka/ on the printed server. The CI workflow is included for manual review.

Search for beach. Save Mirissa with the heart, open View details and choose Add to trip. Create Hills to coast for two days and select Day 1. Browse all destinations in the library, add Kandy and reorder. Move Mirissa to Day 2, add a note and reload. Check that the note and day remain. Try shortening the trip while Day 2 has a stop.

The new TypeScript modules live in src/travel. The model contains Redux Toolkit actions. The React Redux Provider exposes the store to each page. storage.ts restores the plan across full page loads and protects unreadable records. Notes and favourites stay in this browser and device. The planner uses the original 17 records. Weather and preference matching are deferred.

Production files were exercised using Chromium with Playwright serving dist through request interception. Validate Pages URLs after your own deployment. To apply the update, compare the source with your checkout first. Keep your .git directory and use a feature branch based on current main.
