# Validation Journal

## 2026-09-10 — OTP authentication

- `npm run build` completed successfully in `frontend`.
- `python -m unittest discover -s backend/tests -p test_auth_otp.py -v` passed 2 tests against an isolated temporary SQLite database.
- Browser review confirmed that the login page retains sign-in, password recovery, passwordless OTP, and create-account entry points, and that the registration form renders correctly.

## 2026-11-29 KrishiMarket reliability audit

| Check | Evidence |
| --- | --- |
| Backend regression suite | 22 tests passed. Includes OTP, competing offers, payment and ratings, notification state, private verification files, and price limits. |
| API surface | 62 documented operations smoke-tested locally: 41 authentication gates, 13 request-validation paths, 8 public reads. These include startup and admin endpoints. |
| Database compatibility | Fresh Alembic chain passed on SQLite. An existing SQLite copy retained its users, lots, offers, and transactions. PostgreSQL 17 was migrated from empty through a deliberately inserted legacy transaction, which retained its lot and converted the old payment label. Concurrent acceptance in PostgreSQL produced one transaction. |
| Python dependency audit | Replaced python-jose and verified that previously issued access and refresh tokens still decode. pip-audit reported no known vulnerabilities in the resolved requirements. |
| Frontend | Clean install and production build passed. npm audit reported 0 advisories. ESLint reported 0 errors and 25 React effect warnings. |
| Browser workflows | Local password login, OTP verification, and farmer listing passed. Admin, buyer, and farmer browser checks covered 15 authenticated page visits, including an authenticated verification document preview. Marathi desktop and Hindi mobile layouts passed. |
| Render | Frontend revision `2f0aef7` succeeded. 66/66 localized page URLs returned HTTP 200 with the expected language. The updated service worker served live. |
| Remaining production checks | Backend deployment, database schema and storage settings, runtime logs, and provider-backed workflows require access to authenticated Render configuration. Public API health recovered after a 503. Listings returned HTTP 500 on one check and timed out on another. |

### Backend release follow-up

- Render returned HTTP 200 with a degraded database health body, then served a listing. Prices timed out on the same check.
- Added HTTP 503 coverage for a failing database health probe and unavailable listings. All 24 backend tests passed.
