# Clean download and local installation verification

Verified on 11 December 2026 using public GitHub ZIP downloads of frontend commit `d798b4c` and backend commit `8028937`.

## Environment and method

The check ran on the existing Windows computer with Node.js 26.13.1, npm 11.20.0, Docker Desktop, and headless Chrome. It used no copied node_modules, environment files, database records, or build artifacts from the working project. npm could use its existing package cache and Docker reused installed service images. This verifies a clean project installation on this machine; it is not a new-computer, Node.js 22, or clean-OS validation.

The two archives were extracted as adjacent `mahaseel-frontend-main` and `mahaseel-backend-main` folders. `npm run setup` generated fresh local secrets, ran npm ci for both projects, and built the backend and frontend. A second build after moving both folders outside the original project's directory removed a parent-lockfile inference warning and confirmed that the saved relative backend path remained valid.

For isolation, the original project servers were stopped and its Docker containers were paused without deleting their volumes. The downloaded launcher ran with a unique COMPOSE_PROJECT_NAME, which was verified to produce separate PostgreSQL and Redis volumes while using the documented default local ports. The test database started empty. This Compose override is a test-harness precaution for running a second copy on the same computer, not an extra requirement for a first installation.

## Results

| Check | Observed result |
| --- | --- |
| Anonymous public ZIP download | Both repositories downloaded successfully. |
| Dependency installation | npm ci completed for both projects without copying installed dependencies. |
| Backend build | Passed from the downloaded source. |
| Frontend production build | Passed from the downloaded source, including after moving the project folders. |
| Documented launcher | Started PostgreSQL, Redis, Mailpit, backend, and production frontend. |
| Empty-database startup | Zero users and products; 126 categories created automatically. |
| Optional demo seed | Created three local accounts, one approved farm, five fixed-price products, one auction, and local illustrations. |
| Browser sign-in | Buyer signed in through the actual downloaded frontend form. |
| Registration and mail | A new buyer registered, received a verification email in the isolated Mailpit instance, verified the code through the API, and signed in. |
| Fixed-price workflow | Request, merchant acceptance, simulated payment, delivered status, and buyer confirmation completed successfully. |
| Authorization | Buyer denied merchant product creation and administrative access. |
| Live bidding | Two verified buyers submitted bids through the HTTP API and received Socket.IO updates; rejoining returned the current price. Shared updates omitted bidder identity and bid IDs. |
| Mobile layout sample | Auction screen at 390 × 844 showed the live indicator without horizontal overflow or browser runtime errors. This is emulation, not a physical-phone test. |
| Backend regression suite | 22/22 passed in the downloaded backend against isolated PostgreSQL test databases. |
| Frontend tests | 44/44 passed in the downloaded frontend. |
| Original data integrity | Row counts and SHA-256 digests of nine original application tables matched before restarting the original servers. |

The test-only Docker containers and volumes were removed afterward, and the original services and application were restored. Private test credentials, mailbox contents, and database data are not part of the repository.

## Dependency audit finding at installation time

A later [dependency update verification](DEPENDENCY-SECURITY-VERIFICATION.md) reduced the current production audit to zero frontend and three moderate backend entries, with no high or critical findings. The table below records the earlier downloaded lockfiles.

Successful installation and functional tests do not constitute a clean security audit. The same check ran `npm audit --omit=dev --json` against the downloaded lockfiles and received:

| Repository | Moderate | High | Critical | Total audit entries |
| --- | ---: | ---: | ---: | ---: |
| Frontend | 0 | 3 | 1 | 4 |
| Backend | 16 | 21 | 3 | 40 |

These are the registry audit's affected-package entries, including transitive dependencies, not a count of independently demonstrated exploitable application flaws. The frontend findings include Next.js and its Socket.IO client dependency chain. The backend includes multiple direct and transitive dependencies. Exploitability and safe compatible upgrades have not yet been evaluated for every entry. No automatic `npm audit fix --force`, dependency downgrade, or major upgrade was applied during this installation check.

Review and remediate these findings before claiming production readiness or exposing a deployment publicly. Repeat build, regression, and workflow checks after dependency changes. This is an additional pre-delivery engineering task, separate from the successful installation result.

## Remaining delivery work

- Review the remaining moderate backend dependency findings; see the later dependency verification.
- Complete final UI/UX review across principal buyer, merchant, and administrator screens.
- Broaden desktop, tablet, physical-phone, and browser checks; the sampled mobile screen does not cover all interfaces.
- Rehearse fixed-price and auction scenarios for the supervisor demonstration.
- Complete the report diagrams, final screenshots, test results, and actual team contribution/timeline sections.
- Prepare and rehearse the presentation.

Real external payment/email providers, Google sign-in, a complete populated-legacy-database upgrade, and backup restoration into a separate database remain outside the completed checks. The local demonstration uses simulated payments and Mailpit, and Google remains intentionally disabled.