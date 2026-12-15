# Campus Workspace: React SPA, Authentication and Cloud Notes

**Course:** Software Development I (`CSE-2340`)  
**Institution:** International Islamic University Chittagong (IIUC), Department of Computer Science and Engineering  
**Assessment:** Mini Project 5–6 (MP5 + MP6)

Campus Workspace extends the earlier **Secure Login Portal and Notes** practical into a full React Single Page Application (SPA) with Firebase Authentication, institutional `@ac.bd` domain validation, mandatory email verification, protected workspace routes, and private Cloud Firestore notes.

---

## Key Features

### Part A — MP5: React Single Page Application
- **Vite + React + React Router SPA** with client-side navigation across:
  - `/` — Public landing page introducing Campus Workspace with Sign In and Register actions
  - `/login` — Institutional user login (Email/Password + optional Google Sign-In)
  - `/register` — Institutional account registration with automatic email verification trigger
  - `/dashboard` — Protected personal workspace overview, verification summary cards, and recent notes table
  - `/notes` — Protected CRUD notes manager (create, search/filter, view full note, edit, and delete with confirmation)
  - `*` — Public 404 Not-Found fallback page
- **Shared Layout & Reusable Components:**
  - `AppLayout`, `Navbar` (active route indication via `NavLink`, user email badge, sign-out button, responsive mobile drawer), `PageHeading`, `SummaryCard`, `NoteForm`, `NoteItem`, `NoteDetailDialog`, `DeleteNoteDialog`, and `ProtectedRoute`.
- **ShadCN/ui Components:**
  - Built with accessible ShadCN/ui primitives (`Button`, `Card`, `Input`, `Textarea`, `Label`, `Alert`, `Badge`, `Dialog`, and `Table`) styled with Tailwind CSS.
- **Responsive Design:** Adapts cleanly across mobile and desktop screen sizes.

### Part B — MP6: Firebase Authentication & Firestore
- **Institutional Domain Enforcement (`@ac.bd`):**
  - Accepts `@ac.bd` and institutional subdomains such as `student@iiuc.ac.bd` or `faculty@cse.iiuc.ac.bd`.
  - Enforced both in client validation (`src/lib/validation.js`) and Firestore Security Rules (`firestore.rules`).
- **Compulsory Email Verification:**
  - Sends a verification email during registration via `sendEmailVerification`.
  - Unverified accounts cannot access `/dashboard` or `/notes` and are redirected to `/login` with controls to resend or refresh verification status.
- **Persistent Session Tracking:**
  - Uses Firebase `onAuthStateChanged` inside `AuthContext` so refreshing `/dashboard` or `/notes` preserves valid authenticated sessions without storing tokens or passwords in `localStorage` or Firestore.
- **Private Cloud Firestore (`notes` collection only):**
  - Uses a single collection named `notes` with exact fields: `title` (String), `content` (String), `userId` (Firebase Auth UID), and `createdAt` (Firestore Timestamp).
  - Full real-time CRUD (`create`, `list`, `update`, `delete`) scoped strictly to `userId == request.auth.uid`.

---

## Route Structure

| Path | Access | Purpose |
| :--- | :--- | :--- |
| `/` | Public | Project landing page |
| `/login` | Public | Institutional user login & verification check |
| `/register` | Public | New institutional user registration |
| `/dashboard` | Protected | Personal workspace overview & recent notes |
| `/notes` | Protected | Full CRUD personal notes management |
| `*` | Public fallback | 404 Not-found page |

---

## Installation & Local Setup

1. **Clone the repository** and navigate into the project folder:
   ```bash
   git clone <your-github-repository-url>
   cd mp_5_6
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment variables:**
   Copy `.env.example` to `.env` and fill in your Firebase Web SDK keys:
   ```bash
   cp .env.example .env
   ```
   On Windows PowerShell:
   ```powershell
   Copy-Item .env.example .env
   ```

4. **Start the development server:**
   ```bash
   npm run dev
   ```

5. **Run automated tests and production build verification:**
   ```bash
   npm test
   npm run build
   ```

---

## Environment Variable Instructions

All Firebase configuration is loaded from Vite environment variables in `src/lib/firebase.js`:

```env
VITE_FIREBASE_API_KEY=your_firebase_api_key_here
VITE_FIREBASE_AUTH_DOMAIN=your-project-id.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project-id.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789012
VITE_FIREBASE_APP_ID=1:123456789012:web:abcdef1234567890
```

> **Security Note:** `.env` is listed in `.gitignore` and excluded from the submission ZIP script (`npm run package:zip`). Only `.env.example` with sample placeholders is committed.

---

## Firebase Configuration Steps

1. Go to the [Firebase Console](https://console.firebase.google.com/) and create (or select) a project.
2. **Register a Web App** under **Project Settings -> General -> Your apps** and copy the SDK values into `.env`.
3. **Enable Authentication Providers** under **Build -> Authentication -> Sign-in method**:
   - Enable **Email/Password**.
   - *(Optional)* Enable **Google** if you want to allow institutional Google Workspace sign-in.
4. **Create Cloud Firestore** under **Build -> Firestore Database**:
   - Start in **Production mode**.
   - Publish the security rules from `firestore.rules`.

---

## Firestore Security Rules (`firestore.rules`)

The application uses **only one collection (`notes`)** and locks down all reads and writes to authenticated, email-verified `@ac.bd` users who own the document:

```javascript
rules_version = '2';

service cloud.firestore {
  match /databases/{database}/documents {
    function isSignedIn() {
      return request.auth != null;
    }

    function hasVerifiedInstitutionalEmail() {
      return isSignedIn()
        && request.auth.token.email_verified == true
        && request.auth.token.email != null
        && request.auth.token.email.lower().matches('^[^@\\s]+@([a-z0-9-]+\\.)*ac\\.bd$');
    }

    function isValidNoteSchema(data) {
      return data.keys().hasAll(['title', 'content', 'userId', 'createdAt'])
        && data.keys().hasOnly(['title', 'content', 'userId', 'createdAt'])
        && data.title is string
        && data.title.size() > 0
        && data.title.size() <= 150
        && data.content is string
        && data.content.size() > 0
        && data.content.size() <= 5000
        && data.userId is string
        && data.createdAt is timestamp;
    }

    match /notes/{noteId} {
      allow read: if hasVerifiedInstitutionalEmail()
        && resource.data.userId == request.auth.uid;

      allow create: if hasVerifiedInstitutionalEmail()
        && isValidNoteSchema(request.resource.data)
        && request.resource.data.userId == request.auth.uid;

      allow update: if hasVerifiedInstitutionalEmail()
        && resource.data.userId == request.auth.uid
        && isValidNoteSchema(request.resource.data)
        && request.resource.data.userId == resource.data.userId
        && request.resource.data.createdAt == resource.data.createdAt;

      allow delete: if hasVerifiedInstitutionalEmail()
        && resource.data.userId == request.auth.uid;
    }

    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```

---

## Deployment Steps

SPA fallback rewrite configurations are pre-configured for all major static hosts so refreshing deep routes like `/dashboard`, `/notes`, or `/login` never produces a server 404:

- **Vercel (`vercel.json`):**
  1. Push the repository to GitHub and import it in Vercel.
  2. Add all `VITE_FIREBASE_*` environment variables in Vercel Project Settings.
  3. Deploy (`npm run build`, output directory `dist`).
  4. Add your `*.vercel.app` domain to **Firebase Authentication -> Settings -> Authorized domains**.

- **Netlify (`netlify.toml` and `public/_redirects`):**
  1. Connect your GitHub repository in Netlify (build command `npm run build`, publish directory `dist`).
  2. Add all `VITE_FIREBASE_*` variables under **Environment variables**.
  3. Add your `*.netlify.app` domain to Firebase **Authorized domains**.

- **Firebase Hosting (`firebase.json`):**
  1. Run `npm run build`.
  2. Run `firebase deploy --only firestore:rules,hosting`.

---

## Creating the Submission ZIP

Run the built-in packager to create `campus-workspace-mp5-6.zip` excluding `node_modules`, `.env`, `dist`, and `.git`:

```bash
npm run package:zip
```
