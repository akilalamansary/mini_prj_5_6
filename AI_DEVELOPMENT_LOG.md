# AI-Assisted Development Log — Mini Project 5-6

**Project:** Campus Workspace: React SPA, Authentication and Cloud Notes  
**Course:** Software Development I (CSE-2340), Department of CSE, IIUC

---

## 1. Task Understanding
The goal was to extend the earlier **Secure Login Portal and Notes** practical into a unified React Single Page Application (**MP5**) connected to Firebase Authentication and Cloud Firestore (**MP6**). Key requirements included:
- Client-side SPA routing (`/`, `/login`, `/register`, `/dashboard`, `/notes`, and `*` fallback) using React Router.
- Reusable, prop-driven React components and at least three meaningful ShadCN/ui components (`Button`, `Card`, `Input`, `Textarea`, `Label`, `Alert`, `Badge`, `Dialog`, `Table`).
- Responsive layout for both mobile and desktop viewports with clear active-page navigation feedback.
- Institutional email enforcement (`@ac.bd` and subdomains such as `student@iiuc.ac.bd`) and compulsory email verification before accessing private routes.
- Persistent Firebase Auth state across page refreshes, clean sign-out, and a single Firestore collection (`notes`) storing `{ title, content, userId, createdAt }` protected by strict Firestore Security Rules.
- Environment variable safety (`.env.example` included, `.env` excluded).

---

## 2. AI Assistance Used
AI assistance was used during architecture planning, scaffolding, UI component styling, and test creation:
- Structuring the Vite + React Router + Tailwind v4 + ShadCN/ui project layout.
- Writing strict regex validation for `@ac.bd` domains and matching Firestore Security Rules.
- Designing reusable components (`Navbar`, `PageHeading`, `SummaryCard`, `NoteForm`, `NoteItem`, `DeleteNoteDialog`, `NoteDetailDialog`, `ProtectedRoute`) with explicit props and callbacks.
- Generating automated Vitest + React Testing Library tests covering validation, route guards, active navigation, and CRUD form/item interactions.

---

## 3. Implementation Decisions
1. **Strict Single-Collection Firestore Schema (`notes`):** Kept documents strictly limited to `{ title, content, userId, createdAt }` and enforced `keys().hasOnly(...)` in `firestore.rules` so no stray or unauthorized fields can be written.
2. **Client-Side Sorting After UID Query:** Queried `where("userId", "==", userId)` and sorted by `createdAt` descending in `src/services/notesService.js`. This avoids needing a manual Firestore composite index (`userId` + `createdAt`) on fresh Firebase projects while preserving newest-first ordering.
3. **Graceful Missing-Env Handling:** Added `isFirebaseConfigured` checks in `src/lib/firebase.js` and an informational warning `Alert` in `AppLayout.jsx` so the UI explains missing `.env` values cleanly instead of crashing with a blank screen.
4. **Auth Reload Before Verification Check:** Used Firebase `reload(user)` on login and on the "I've Verified — Continue" button so newly clicked email verification links are recognized immediately without forcing the user to sign out and back in.
5. **Multi-Host SPA Rewrites:** Included `vercel.json`, `netlify.toml`, `public/_redirects`, and `firebase.json` so direct page reloads on `/dashboard` or `/notes` always resolve to `index.html` in production.

---

## 4. Testing Performed
- **Unit Tests (`src/test/validation.test.js`):** Verified `@ac.bd` validation (accepting `student@iiuc.ac.bd`, `faculty@cse.iiuc.ac.bd`, `admin@ac.bd`; rejecting `@gmail.com`, `@fakeac.bd`, `@iiuc.ac.bd.com`), password/confirm-password checks, note length checks, and Firebase error message mapping.
- **Integration & Component Tests (`src/test/routingAndAccess.test.jsx`):** Verified:
  - Public routes (`/`, `/login`, `/register`, and `*` 404 fallback) render properly.
  - Active navigation link receives active styling/`aria-current="page"`.
  - Unauthenticated and unverified `@ac.bd` users are redirected away from `/dashboard` and `/notes` to `/login`.
  - Refresh loading state (`authLoading === true`) shows a loading indicator rather than prematurely redirecting a valid user.
  - Verified `@ac.bd` users can view `/dashboard`, navigate to `/notes`, create/edit/delete notes, and sign out.
- **Production Build Check:** Verified `npm run build` outputs clean static assets in `dist/` with zero bundling errors.

---

## 5. One Error Investigated and Fixed
**Issue:** While testing domain validation against edge-case inputs, a naive `.endsWith("ac.bd")` check would incorrectly accept spoofed domains such as `user@fakeac.bd` or `user@not-ac.bd`.  
**Investigation & Fix:** Replaced suffix matching with an anchored boundary regex `^[^\s@]+@(?:[a-z0-9-]+\.)*ac\.bd$` in `src/lib/validation.js` and mirrored the identical rule in `firestore.rules` (`request.auth.token.email.lower().matches('^[^@\\s]+@([a-z0-9-]+\\.)*ac\\.bd$')`). Added explicit negative unit test cases for `@fakeac.bd` and `@iiuc.ac.bd.com` to prevent regressions.

---

## 6. Personal Reflection
Building MP5 and MP6 together clarified how frontend SPA UX and backend security rules complement each other: client-side route guards and domain checks improve usability and immediate feedback, while Firestore Security Rules provide the real security boundary. Keeping components modular with explicit props and writing automated tests for protected routes made refactoring and verification significantly faster and more reliable.
