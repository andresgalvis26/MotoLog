# AGENTS.md

## Run And Verify
- Install: `npm install`
- Dev server: `npm start`
- Production build: `npm run build`
- Tests exist, but `src/App.test.js` is still the default CRA scaffold (`learn react`) and is not a reliable verification target for the current app. Prefer `npm run build` unless you intentionally update tests.

## Environment
- Frontend API base URL comes from `REACT_APP_API_URL`.
- Local default: `.env.development` -> `http://localhost:5180/api`
- Production default: `.env.production` -> `https://felipeos-api.runasp.net/api`

## App Structure
- `src/App.js` is the real wiring entrypoint.
- All app pages except `/login` are wrapped by `AuthProvider` + `ProtectedRoute`.
- Shared layout (`Navbar` + `Footer`) lives in `AppShell`, which is only used for protected routes.
- If you add a new private page, place it inside the protected `AppShell` route tree. If you add a public page, do not place it there.

## Auth And API Calls
- Do not bypass `src/services/api.js` for normal API work.
- `src/services/api.js` automatically attaches `Authorization: Bearer ...` using the token stored by `src/context/AuthContext.js` under localStorage key `motolog-auth`.
- Login flow is frontend-driven from `src/components/Auth/LoginPage.js` and expects backend `POST /auth/login` to return `token` and `expiration`.

## Upload And Update Conventions
- MotoLog file flows use `multipart/form-data`, not base64 JSON.
- Use the entity service builders in `src/services/*.js`; they already construct `FormData` correctly.
- Backend update endpoints for MotoLog use `POST` for updates, not `PUT`, to stay compatible with the deployed IIS/shared-hosting setup. Do not “correct” these to `PUT` in the frontend.

## Styling Conventions
- Preserve the existing design language defined in `src/index.css`.
- Reuse the shared utility classes there (`module-*`, `surface-card`, `glass-panel`, `soft-chip`, `detail-row`) before inventing one-off styling.
- Dark mode is class-based Tailwind (`darkMode: 'class'`) and is controlled by `useTheme`; new UI should work in both themes.

## Business Rules Already Encoded
- Maintenance records now distinguish scheduled vs completed upcoming service using `nextMaintenanceMileage` + `nextMaintenanceCompleted`.
- Dashboard alerts and maintenance filters should ignore upcoming controls already marked completed.

## Backend Coupling Worth Remembering
- This repo depends on the separate backend project `FelipeOS.API`.
- MotoLog endpoints are now protected by JWT on the backend, so frontend changes that add new MotoLog calls should assume authentication is required.
