# Dependency security update verification

Verified locally on 11 December 2026 after updating the dependency lockfiles.

| npm audit scope | Frontend before | Frontend after | Backend before | Backend after |
| --- | ---: | ---: | ---: | ---: |
| Production dependencies | 4 | 0 | 40 | 3 |
| All dependencies, including development | 13 | 0 | 71 | 20 |

No high or critical entries remain in either current audit. The remaining backend entries are moderate: three in the production dependency graph and twenty when development tools are included. These counts describe affected package entries, not independently demonstrated application exploits. Audit results can change as advisories are published.

## Changes

- Updated Next.js and its ESLint configuration to 16.5.1 and refreshed compatible dependency versions in both lockfiles.
- Required ws 8.23.0 or later in the supported 8.x line.
- Updated Fastify static serving and Nodemailer; adapted the static response header callback to Fastify Reply.
- Removed unused backend dependencies, including Firebase packages, unused Swagger adapters, and the unused TypeORM seed runner. The existing category seed commands remain supported.
- Replaced the direct uuid dependency with Node.js randomUUID for token identifiers.
- Pinned Stripe 22.1.1 to preserve the existing explicit payment API version. Real Stripe payments were not tested.

## Verification

- Both production builds passed; frontend ESLint passed.
- Frontend tests: 44/44; backend tests: 22/22, including isolated PostgreSQL integration tests.
- Actual browser buyer sign-in, new account registration with local Mailpit verification, and the full fixed-price workflow passed with simulated payment.
- Two verified buyers placed HTTP bids and received Socket.IO updates; buyer restrictions passed.
- Mobile emulation at 390 by 844 showed the live auction without horizontal overflow or browser runtime errors.
- All six demo WebP images and the Swagger UI static bundle loaded successfully.

The application was restarted at localhost:3001. This check used the existing Windows machine and local demonstration services. It does not repeat the earlier clean ZIP installation, validate a physical phone, or test real external payment/email providers.

## Remaining work

The production warnings originate in TypeORM 0.3.31's glob/minimatch dependency chain. Development tools add further moderate entries. npm proposes major upgrades for some findings; no forced major upgrade or blanket glob override was applied. Review upstream compatibility and repeat integration checks before changing the ORM/tooling major versions.

Relevant registry advisory references: [glob cancellation](https://github.com/advisories/GHSA-3g3m-2fjr-6pw4), [glob ignore handling](https://github.com/advisories/GHSA-c6wh-w8c3-cv3g), [minimatch amplification](https://github.com/advisories/GHSA-g3hv-75wg-m249), and [minimatch escaping](https://github.com/advisories/GHSA-c859-jr93-m5j4).

The earlier installation audit is retained as historical evidence in [the clean-install report](CLEAN-INSTALL-VERIFICATION.md). Remaining UI/UX, broader device checks, report diagrams, and presentation work are unchanged.
