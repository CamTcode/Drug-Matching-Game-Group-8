# Contributing Guide
 
How to set up, code, test, review, and release so contributions meet our Definition of Done. Parts of this guide will change as the project's structure becomes clearer.
 
## Code of Conduct
 
Everyone must communicate respectfully and help maintain a professional, collaborative environment. Issues between team members should be addressed so they can be solved as a team. If a situation starts to get out of hand, contact your designated TA or Professor while keeping your partner informed of what is going on.
 
## Getting Started
 
**Requirements:** Node.js 22.22.1 or newer (npm is included) and Git. You also need access to modify the repo. Ask the Project Manager for access to the team's Supabase project and Cloudflare worker if your work needs them.
 
```bash
git clone https://github.com/CamTcode/Drug-Matching-Game-Group-8.git
cd Drug-Matching-Game-Group-8
npm install      # also installs the Husky pre-commit hook
npm run lint     # runs ESLint
npm test         # runs the Vitest suite
npm run build    # runs the local build
npm run dev      # opens the app locally
```
 
If lint, tests, and build all pass, your setup works.
 
**Live database check (optional):** create a `.env.local` file as described in the [README](README.md#backend), then run `npm run check:supabase`. Keep `.env.local` out of Git. This check is separate from `npm test`, which uses local fixtures and works offline. It is not part of CI.
 
**AI tools:** if you use AI coding tools, follow the instructions in [AGENTS.md](AGENTS.md).
 
## Branching & Workflow
 
We use a trunk-based workflow, which lets team members work asynchronously. Each team member works on their own branch and pulls from `main` for recent changes. After finishing a feature, they open a pull request, which is reviewed by the team's designated Quality Owner and then merged into `main`. Changes to `main` are made only through a merge via pull request (direct pushes are blocked). Rebasing is fine on your own branches.
 
The general process:
 
1. Create your own branch with a name representing your feature.
2. Pull from `main` so you have the latest changes.
3. Make changes locally on your branch.
4. Commit changes following the [Commit Messages](#commit-messages) guide.
5. Open a pull request once finished.
6. The Quality Owner reviews the pull request.
7. Merge your branch into `main` via the pull request.
 
Branch naming conventions:
 
| Type  | Description                        | Example                  |
| ----- | ---------------------------------- | ------------------------ |
| Feat  | A new feature                      | `feat/pause-button`      |
| Test  | Adding tests or fixing tests       | `test/score-calculation` |
| Fix   | Bug fix                            | `fix/title-not-showing`  |
| Docs  | Adding documents or changes to one | `docs/update-readme`     |
| Style | Changes to the style/format        | `style/add-header-credits` |
 
## Issues & Planning
 
Log issues in the **Issues** tab of this repo. Give each issue a clear title and a more in-depth description. Add a label based on the severity of the issue, and tag who you think is best suited to help. Also notify the team through a communication channel of your choice, but keep the discussion and resolution recorded in the repository.
 
## Commit Messages
 
Follow the conventional commits format: the commit type first, then a brief description.
 
| Type  | Description                        | Example                                               |
| ----- | ---------------------------------- | ----------------------------------------------------- |
| Feat  | A new feature                      | `feat: added pause button to menu`                    |
| Test  | Adding tests or fixing tests       | `test: new test for score calculation`                |
| Fix   | Bug fix                            | `fix: fixed title not showing up`                     |
| Docs  | Adding documents or changes to one | `docs: edited README for the changes from xxxx branch` |
| Style | Changes to the style/format        | `style: added header with credits`                    |
 
If none of the listed types fit, a team member may create a new type as long as it follows the same format. They must explain the reasoning and what the new type covers to the rest of the team before using it.
 
## Code Style, Linting & Formatting
 
Our stack is TypeScript with React, built with Vite. We use ESLint for linting and do not use a separate code formatter.
 
- **Linter:** ESLint 9 with `typescript-eslint`, `eslint-plugin-react`, and `eslint-plugin-react-hooks`. The config is `eslint.config.mjs` at the repository root.
- **Check locally** (same command CI runs): `npm run lint`
- **Fix locally:** `npm run lint:fix`
- **Automated check (CI):** `.github/workflows/lint.yml` runs `npm run lint` on pull requests and on pushes to `main`. A PR cannot merge until it passes.
- **Pre-commit hook:** `npm install` sets up a Husky pre-commit hook that runs checks before each commit. Do not bypass it with `--no-verify`. If the hook blocks a commit, fix the problem instead.
 
## Testing
 
We test with Vitest and React Testing Library (including user-event and jest-dom) in a jsdom environment. Test files sit next to the code they test in `src/` and are named `*.test.ts` or `*.test.tsx`. Shared test setup is in `src/test/setup.ts`.
 
- **Run tests locally:** `npm test`
- **Run a single test file:** `npm test -- src/matching/question.test.ts`
- **Run tests with coverage:** `npx vitest run --coverage`
- **Automated check (CI):** `.github/workflows/test.yml` runs the tests with coverage on every pull request and on pushes to `main`, and uploads the coverage report as a build artifact.
 
Tests run offline against local fixtures, so they do not need Supabase access.
 
Each major file should have its own test file, and new tests should be added whenever a new feature is made, so the pieces are verified to work together. Our coverage target is **80%**, measured across the files in `src/`, excluding test files, `main.tsx`, `src/test/`, and type declaration files. The target is not currently enforced, so a PR will not fail for falling below it.
 
Other team members can also test manually during review to confirm quality and that a new feature is not confusing from a user's perspective.
 
## Definition of Done
 
A change is done when every check below passes. This is a shared commitment: the author, the reviewer, and the role owners each have a part. The checks must pass before anything merges to `main`. Branch protection on `main` makes this rule enforceable instead of a matter of memory.
 
| #  | Check | Enforced by | Status | Sprint | Owner |
| -- | ----- | ----------- | ------ | ------ | ----- |
| 1  | Lint passes | `.github/workflows/lint.yml` runs `npm run lint` (ESLint), set as a required status check. Config in `eslint.config.mjs` | Built | 2 | Project Manager |
| 2  | Tests pass | `.github/workflows/test.yml` runs the Vitest suite with coverage, set as a required status check | Built | 2 | Quality Owner |
| 3  | 80% coverage target | Coverage step in `test.yml` generates a report. The 80% minimum is not enforced yet, so a PR does not fail below it. Coverage is measured across `src/`, not only changed files | Partially built | 2 | AI Coordinator |
| 4  | No secrets committed | GitHub secret scanning with push protection | Not built yet | 2 | Project Manager |
| 5  | Dependencies checked | `.github/dependabot.yml`, with updates tested before merge (see [Security & Secrets](#security--secrets)) | Not built yet | 2 | Project Manager |
| 6  | Peer review approved | Branch protection on `main`: 1 approving review required, direct pushes blocked | Built | 1 | Project Manager |
| 7  | README, CHANGELOG, and (if direction changes) DIRECTIONS updated | PR template checklist (`.github/pull_request_template.md`), verified by the reviewer | Not built yet | 1 | Quality Owner |
| 8  | Follows project direction and partner needs | PR template checkbox, confirmed by the Project Manager's review | Not built yet | 1 | Project Manager |
| 9  | Follows AI guidelines ([AGENTS.md](AGENTS.md)) | PR template checkbox, confirmed by the AI Coordinator's review | Not built yet | 1 | AI Coordinator |
| 10 | Commit messages follow our format | Reviewer checks against the [Commit Messages](#commit-messages) section (a commitlint CI job may be added later) | Manual | n/a | Quality Owner |
 
**Who opens and reviews PRs:** the author opens the PR and fills in the template. The Quality Owner reviews it. If the Quality Owner is the author, a different team member reviews it, so no one approves their own work.
 
**If a check cannot be met:** the author lists which check and why in the PR description, and the reviewer records the decision there. It is never skipped silently.
 
## Contribution Norm
 
Every team member owns at least one piece of accepted work in every sprint. This feeds the contribution lines in Sprint Notes, so we write it as something we will actually follow.
 
**Where our work lives:** this GitHub repository. Pull requests, Issues, and PR reviews are the record. Work that happens elsewhere (Discord discussions, calls with our partner) counts only once it is logged in an Issue or PR.
 
**What "accepted" means:**
 
| Kind of work | Accepted when |
| ------------ | ------------- |
| New feature | PR merged to `main` after meeting the Definition of Done |
| Bug fix | Issue closed and linked to a merged PR |
| Tests | PR merged that adds or fixes tests, with the new code covered by tests (80% target) |
| Docs, style, or formatting | PR merged after review by someone other than the author (a Discord discussion alone does not count) |
| Code review | Review logged on GitHub on a PR you did not author, with substantive comments or an approval |
 
**Making the norm workable:**
 
- **Sizing:** one feature or change per PR, small enough to review in about 30 minutes. If a feature is bigger, split it across several PRs or Issues so each person's contribution is visible.
- **Review turnaround:** reviewers respond within 2 business days. If a PR sits longer, the author pings the reviewer in Discord, then asks the Project Manager to reassign it.
- **Pairing:** pair work is allowed. The pair opens one PR with both names in the description and uses `Co-authored-by:` in the commit, so both people are credited.
- **Mid-sprint check:** at the midpoint of each sprint, the team checks that everyone has an open Issue or PR assigned. If someone is blocked, we adjust scope or pair them with a teammate instead of waiting until the end.
- **Missing the norm:** if someone can't land accepted work in a sprint (illness, blocker), they tell the team before the sprint ends, and the reason is noted in Sprint Notes.
 
## Pull Requests & Reviews
 
All code changes are submitted through a pull request. For large features, also communicate through your designated channel so all roles can give input.
 
**For the person creating a pull request:**
 
- Write a clear title and description, with a summary of the feature or changes.
- Keep it scoped: one feature or one change.
- Include the results of your own tests and the lint check.
 
**For the person reviewing:**
 
- Check that the Definition of Done checklist has been followed.
- Check that the code passes lint and has a test file.
- Write additional tests to catch any major bugs the author may have missed.
- Check that commits follow the commit style.
- Review README changes to make sure they are an accurate summary.
 
## CI/CD
 
GitHub Actions runs `lint.yml` and `test.yml` (in `.github/workflows/`) on every pull request and on pushes to `main`. Both are required status checks.
 
When a PR is merged to `main`, Cloudflare builds the project (`npm run build`, output directory `dist`) and deploys it automatically. The production URL is listed in the [README](README.md#deployment).
 
## Security & Secrets
 
Never commit private user information, passwords, keys, or access tokens to the repository.
 
- Keep local configuration in `.env.local`, which must stay out of Git.
- Only the Supabase **publishable** key belongs in client-side code or local checks. Never commit service-role or admin keys.
- Report any concerns privately to the project partner and discuss with the team how to resolve them.
- Keep dependencies up to date and check them before using them. When updating a dependency, test it for compatibility with the current code before merging so nothing breaks.
 
Scanning tools assigned in the Definition of Done (secret scanning, Dependabot) will be documented here by the Project Manager as they are set up.
 
## Documentation Expectations
 
As stated in the Definition of Done:
 
- Update `README.md` if a feature is major or setup instructions change, and add a summary to `CHANGELOG.md`.
- If a feature could change the direction of the project, also log it in `DIRECTIONS.md`.
- Longer design discussions and decisions live in `docs/` as RFCs and ADRs. Use an RFC to propose a significant change and an ADR to record a decision once it is made. Link to them from your PR when relevant.
 
## Release Process
 
We use semantic versioning (`v1.0.0`) for releases and tag a commit with that version for each release. `CHANGELOG.md` follows the same format and acts as a traceable history of our releases.
 
**Publishing:** the app is hosted on Cloudflare Workers and deploys automatically when a PR merges to `main`.
 
**Rollbacks:** roll back when a major bug in a new release makes the app nearly unusable. Otherwise, make minor updates to fix the issue. To roll back:
 
1. Notify the team.
2. Open a revert pull request that undoes the problematic changes.
3. After review, merge it. Cloudflare then redeploys the previous working version.
4. Fix the bug, add tests, and release the fixed version.
 
## Support & Contact
 
Use GitHub Issues for bugs and the Discord channel for general questions. Response time is around 1-2 business days.
 
**Project Maintainer**
 
- Name: Olivia Cleveland
- Email: clevelol@oregonstate.edu
- Discord: https://discord.gg/dVwCYbRMav
- Hours: 9:00am - 10:00pm PT
