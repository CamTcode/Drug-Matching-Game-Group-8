# AI Agent Instructions

## Project Overview

We are building a customizable, game-based study application for PharmD students preparing for their final licensing exam. The game helps students practice relationships between drug names, the receptors or pathways drugs target, and disease uses.

The planned rollout is Spring 2027, ahead of the Summer 2027 licensing exam.

## Source of Truth

Read these before changing anything. They are the source of truth, so do not copy their contents into this file or into code comments.

- Requirements, success metrics, and the definitions of "session," "complete," and "abandoned": `docs/requirements.md`
- System design, data model, interfaces, deployment, and open technical questions: `docs/design.md`
- Risks and external prerequisites (the only risk register): `docs/risks.md`
- Decision records: `docs/adr/`
- Setup, local development, and how to contribute: `README.md` and `CONTRIBUTING.md`

Items marked **(Planned)** in these documents are not built. Do not describe them as working. Remove the tag in the same pull request that builds the feature, and update the docs in the same pull request as the code they describe.

## Project Status

This project is in active development. Inspect the repository before assuming that a file, feature, tool, command, or convention already exists.

Confirmed project priorities:

- The application must work across platforms and support mobile devices.
- The result should be successfully deployed and have an interface that its intended maintainer can update.
- The game should be customizable for different study needs.

The stack is React, TypeScript, and Supabase, hosted on Cloudflare Workers. ESLint and Vitest run in CI on every pull request. Do not present any guesses or assumptions on team ownership or design decisions.

## Core Product Requirements

The full list, with acceptance criteria, is in `docs/requirements.md`. In short:

### Matching Game

- Let a learner choose between two and four information columns for a matching activity.
- The four information types are generic drug name, trade or brand name, receptor or pathway targeted, and disease use.
- Let learners choose which information they want to study and provide simpler and more challenging matching modes.
- Generate each question without duplicate answers within that question.

### Drug Information

- Distinguish primary uses from off-label uses when that information is available and verified.
- Preserve the relationships between drug records, names, receptors or pathways, and diseases when generating matching questions.
- Do not invent drug information. Flag unknown or conflicting information for verification against sources approved by the team or project partner.
- The project partner supplies the drug content.

### Administration and Data Updates

- Provide an editable way for a non-technical user to maintain drug information, including bulk CSV import and correcting a drug's pronunciation. These are requirements (see `docs/requirements.md`, FR-5 to FR-8). Their status is tracked there and in `docs/design.md`.
- CSV import rules that are still open (duplicates, multiple values, partial failures) are listed in `docs/design.md`. Confirm them with the team or project partner before treating them as final.

## Terminology

- The partner's name for the field is "receptor targeted," and the requirements use "receptor or pathway targeted." The database columns and CSV headers currently use `mechanism_of_action` and `disease_use`.
- Do not rename database columns, CSV headers, or user-facing labels without team agreement. If you find the labels inconsistent, flag it. The open question is recorded in `docs/design.md`, section 7.

## Current Project Decisions and Open Questions

Confirmed:

- Cross-platform operation and mobile capability are required.
- The intended outcome is a deployed game with an updateable interface.
- Stack: React, TypeScript, Supabase, with Cloudflare Workers for hosting.
- Checks and branch/PR rules are defined in `CONTRIBUTING.md`.

Still to be decided and documented once agreed (see the open questions in `docs/requirements.md` and `docs/design.md`):

- Who owns the hosting and database accounts after handoff.
- CSV import behavior and the exact administrative workflow.
- Browser and iOS support beyond the Chromium target.

Do not silently make these decisions on behalf of the team. When a decision is needed, offer a small number of reasonable options, explain the trade-offs briefly, and ask the team or partner when the decision affects project scope, security, data, architecture, or deployment.

## Default Development Workflow

Use this as the initial team workflow until the team documents a different one in `CONTRIBUTING.md`. Do not assume that all repository settings or automation described below already exist.

1. **Inspect first.** Read the relevant files and documentation, check the repository status, and identify the existing stack and commands before changing anything.
2. **Understand the task.** Follow the issue or task description. If an important requirement is unclear, state the uncertainty before making a consequential assumption.
3. **Keep changes focused.** Make the smallest coherent change that addresses the task. Avoid unrelated rewrites, unnecessary dependencies, and premature architecture.
4. **Use a separate branch.** When working with Git, make changes on a task-specific branch rather than directly on the default branch. Check the repository's actual default branch and existing rules first.
5. **Check your work.** Run `npm run lint` and `npm test` (plus any type-check script) before presenting work as ready. Do not claim a check passed unless you ran it and it passed.
6. **Handle missing checks honestly.** If a change has no relevant test, add one. Do not add new tools or large testing setups without team agreement.
7. **Update documentation.** Update setup or feature documentation, and the matching section of `docs/requirements.md`, `docs/design.md`, or `docs/risks.md`, when a change makes it inaccurate or when new instructions are needed.
8. **Review the diff.** Before presenting work as ready, inspect the changed files for accidental edits, unrelated changes, secrets, obvious errors, and requirements that were missed.
9. **Summarize clearly.** Report what changed, which checks were actually run and their results, and any remaining limitations or decisions needed.
10. **Use the team's review process.** Follow `CONTRIBUTING.md`: work on a feature branch, use conventional commit messages, and open a pull request for Quality Owner review. Never push directly to `main`.
    
## General Coding Practices

- Prefer clear, readable, maintainable code over clever or unnecessarily complex solutions.
- Follow conventions already present in the repository. If none exist, use the conventions of the chosen language and framework and document the team's decision when appropriate.
- Keep application logic, user-interface code, and data access reasonably organized for the chosen stack. Do not impose a specific architecture before the stack is selected.
- Consider small screens, touch input, accessibility, and readable text when designing the game interface.
- Use representative example data for development. Clearly label mock or sample records so they are not mistaken for verified drug data.
- Avoid duplicate matching choices within a question and account for drugs that have multiple trade names or disease uses.
- Do not claim the application is cross-platform, accessible, secure, or deployable without checking the relevant behavior.

## AI Use, Drug Information, and Confidentiality

- Follow the team's and project partner's rules for approved AI tools and permitted data sharing.
- Never put passwords, API keys, access tokens, or other credentials in prompts, source code, issues, commits, or documentation.
- Do not send non-public partner information, restricted datasets, private meeting content, or other confidential materials to an external AI tool unless explicitly permitted.
- If it is unclear whether a tool may receive particular information, do not paste it. Ask the team or project partner first.
- Treat AI-generated drug information as unverified until checked against appropriate sources agreed on by the team.
- Keep the application educational. Do not present game content as personalized medical advice.
- Never commit `.env` files or Supabase keys, especially the service role key. Use environment variables.

## Privacy and Usage Metrics

- The app collects no personal student data. Do not add names, logins, or IP addresses to any table, log, or analytics.
- Usage is measured only through anonymous session records: a random session ID, a browser-stored device ID, and timestamps. The success metrics and the definitions of "session," "complete," and "abandoned" (5 minutes with no answer) are in `docs/requirements.md`. Code must use the same definitions.
- Counts of devices are not counts of students. Report them as "distinct devices."

## Where to Find Things

Setup commands, directory structure, architecture, the database structure, the deployment target, and the rollback path are documented in `README.md` and `docs/design.md`. If you find something missing or out of date, say so and update the relevant file.

The AI Coordinator is responsible for tracking gaps and keeping this file current.

## Keeping These Instructions Current

Update this file when the team makes a confirmed technical or process decision, establishes an important convention, or discovers a constraint that AI tools need to follow.

Keep instructions accurate and concise. If this file conflicts with a newer documented team or partner decision, flag the conflict and ask the team to resolve it instead of silently choosing one.