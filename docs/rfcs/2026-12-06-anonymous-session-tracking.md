# RFC: Track student use with anonymous session records

- **Status:** Proposed.
- **Date:** 2026-12-06

## Context

The Definition of Shipped sets success metrics for student use, session length, and abandoned sessions (see `docs/requirements.md`, SM-5 and SM-6). Measuring them requires logging when games start, when answers are given, and when sessions finish.

The game has no student accounts, and the earlier design assumed it collects no student data. We want usage numbers without collecting personal data or adding logins, which would need OSU sign-in and possibly an IT or privacy review.

## Decision

- Each game creates a session record with a random session ID, a device ID stored in the browser, and timestamps: start, last activity (updated on each answer), and end (set when the results screen appears).
- A separate table logs when each question starts and is answered.
- A session with no answer for 5 minutes is marked abandoned. Abandoned sessions are kept but not counted as complete, even if the player later finishes. Starting a new game creates a new session.
- No names, logins, or IP addresses are collected by the application.
- Results are reported as "distinct devices," not students.

## Alternatives considered

- **Student sign-in (for example OSU single sign-on).** Gives exact student counts, but needs approval, adds work, and collects identities.
- **Counting by IP address.** Less accurate, because campus networks share IPs and phones change networks, and an IP address is more sensitive than a random browser ID.
- **No usage tracking.** Simplest, but we could not show that students use the game, which is what the Definition of Shipped measures.
- **A short anonymous survey as a cross-check.** Not a replacement, but we may use it alongside the device count.

## Consequences

- Counts are approximate. One student on several devices, or clearing browser data, inflates the count, and students sharing a computer deflate it.
- The privacy position in `docs/design.md` changes from "stores nothing about students" to "stores only anonymous session records." Whether OSU requires a review is an open question (`docs/requirements.md`, open question 6).
- Session tables need access policies that let anonymous players write their own records without reading anyone else's.
- If exact counts or progress tracking are ever needed, student sign-in becomes a new decision and requires a privacy review.