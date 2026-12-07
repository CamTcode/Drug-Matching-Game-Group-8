# Objective

Create a Pharmacy matching game using trade names, generic names, disease uses, and mechanisms of action so students can study for their NAPLEX in the spring.

## Key for Impact

- H = High
- M = Medium
- L = Low

Each risk is shown as Impact/Likelihood, for example H/M.

## Ranked Open Risks

Ranked from most to least urgent. Each risk has an owner in the register below.

| Rank | Risk | Category | Impact/Likelihood | Owner |
| --- | --- | --- | --- | --- |
| 1 | R-8 Supabase pauses on the free tier | Technical | H/H | Camden |
| 2 | R-12 Drug data delivery date and format are not confirmed | External prerequisite | H/M | Olivia |
| 3 | R-13 CSV upload and edit form are not built yet | Technical | H/M | Olivia |
| 4 | R-14 Pronunciation of untested drugs may be unreliable | Technical | H/M | Aimee |
| 5 | R-16 Plan limits are unverified for 70 simultaneous players | Technical | H/M | Camden |
| 6 | R-18 Partner time for the trial is not confirmed | External prerequisite | H/M | Aimee |
| 7 | R-21 Session logging is not built and must be live for the trial | Technical | M/M | Camden |
| 8 | R-19 Student use depends on the partner announcing the game | External prerequisite | M/M | Aimee |
| 9 | R-15 Browser text-to-speech voices differ | Technical | M/M | Aimee |
| 10 | R-10 Admin login is tied to Supabase Auth | Technical | M/M | Olivia |
| 11 | R-11 Cloudflare build result is not visible | Technical | M/M | Seth |
| 12 | R-17 Hosting accounts are held by one team member | Team | M/M | Camden |
| 13 | R-7 No formatting check or agreed file organization | Technical | M/H | Olivia |

## Risk Register

### R-7 — Technical, M/H

ESLint already checks relevant pull requests. But we have no separate formatting check or any agreed upon, file organization of the Repo. So inconsistent formatting can make shared files harder to review. 

- **Owner:** Olivia
- **Mitigate:** Setup another form of format checking and file organization system.
- **Trigger:** If formatting repeatedly slows reviews, agree on formatting rules and automate them.

### R-8 — Technical, H/H

Our supabase will pause due to inactivity as we are on the free tier and it's currently undecided how we are going to deal with this. Our website can't query the database while it's paused, causing it to fail completely. 

- **Owner:** Camden
- **Mitigate:** Research into different methods of how to solve this, including contacting our partner about it. 
- **Trigger:** Goes undecided before winter term and our best time to test different methods (when most of us will be on break), is wasted.

### R-10 - Technical, M/M

The way our current admin login is tied to supabase specific features (Auth users for login). This means it would be much more difficult to migrate our database if needed, or if our project gets handover and the want to use a different platform. 

- **Owner:** Olivia
- **Mitigate:** Spike it by creating my own Auth users table, and secure it using Better Auth.
- **Trigger:** No spike done by the first week in winter term.

### R-11 - Technical, M/M

We have Cloudflare run as an action but the result is not visible. We won't know if it's a critical error or a more minor one that doesn't break the domain. 

- **Owner:** Seth
- **Mitigate:** Make github action (github/workflow/build.yml) that runs, npm run build.
- **Trigger:** No build.yml created by the first week of winter term

### R-12 — External prerequisite, H/M

The project partner is supplying at least 300 drug entries (generic name, trade name, receptor targeted, and disease use). The delivery date and file format are not yet confirmed. The week 1 trial, the load test, and the pronunciation testing all need real data.

- **Owner:** Olivia
- **Mitigate:** Agree on a delivery date and CSV format at the winter week 1 partner meeting. Use the sample data we already have for the trial if the full set is late.
- **Trigger:** No delivery date agreed by the end of winter week 1, or data not received by the end of winter term.

### R-13 — Technical, H/M

The admin login page is built, but the CSV upload and the entry edit form are not. The partner is to test them at the trial at the end of week 1 of Spring 2027, and the proposed launch is the end of week 3.

- **Owner:** Olivia
- **Mitigate:** Build and test the upload and edit form during winter term. Review PR #60 (proposed CSV upload) early.
- **Trigger:** CSV upload not working end to end by the end of winter week 6.

### R-14 — Technical, H/M

Pronunciation of drug names with browser text-to-speech is often wrong. Only a few drugs have been tested so far, and the accuracy report is not ready. Accuracy on drugs not used for tuning is unknown, and the target is not yet agreed with the partner.

- **Owner:** Aimee
- **Mitigate:** Run the tester on about 150 drugs, tune on part of the list, and measure on drugs not used for tuning. Provide the per-drug correction form so the partner can fix individual names.
- **Trigger:** Accuracy on the held-out sample is below the target agreed with the partner by the end of winter week 6.

### R-15 — Technical, M/M

Text-to-speech voices differ between Chrome, Safari, and Firefox, so a pronunciation that sounds right in one browser may not in another.

- **Owner:** Aimee
- **Mitigate:** Test in the browsers students are most likely to use. Consider pre-generated audio files if differences are large.
- **Trigger:** The partner or a tester reports a name that sounds correct in one supported browser and wrong in another.

### R-16 — Technical, H/M

The game must support 70 players at once with at least 300 drugs. The Supabase and Cloudflare plan limits have not been checked against this, and the load test has not been run.

- **Owner:** Camden
- **Mitigate:** Read the current plan limits, choose a load-testing tool, and run the test at 70 users with 300 drugs, then with 1,000.
- **Trigger:** Plan limits are below what the test needs, or the load test is not run by the end of week 1 of Spring 2027.

### R-17 — Team, M/M

The Cloudflare and Supabase accounts are held by one team member, the team lead. All team members have access. The project depends on that one account until ownership is handed to the partner.

- **Owner:** Camden
- **Mitigate:** Keep a short list of what is hosted where, and keep every team member's access current. Plan the transfer to the partner for the handoff.
- **Trigger:** Any team member loses access, or the account holder becomes unavailable.

### R-18 — External prerequisite, H/M

The partner's time is needed for the week 1 trial of Spring 2027: reviewing the design and interface (Seth), scoring pronunciation (Aimee), and testing the CSV upload and edit form (Olivia). His availability is not yet confirmed.

- **Owner:** Aimee, who coordinates with the partner
- **Mitigate:** Confirm dates at the winter week 1 partner meeting. Show early screenshots in winter so feedback does not wait until the trial.
- **Trigger:** No trial date agreed by the end of winter week 3.

### R-19 — External prerequisite, M/M

The student use target (50 distinct devices within 4 weeks of launch) depends on the partner announcing the game to the class and helping recruit 10 to 15 students for winter feedback sessions. The channel is not yet confirmed.

- **Owner:** Aimee
- **Mitigate:** Confirm the class email list or other channel with the partner. Prepare a short announcement note and the URL.
- **Trigger:** No channel confirmed by the end of winter week 3.

### R-21 — Technical, M/M

Session and question logging, which measure student use and engagement, are not built. The instrumentation must be live by the week 1 trial of Spring 2027, and the access policies for anonymous writes need care so one player cannot change another's record.

- **Owner:** Camden / Olivia
- **Mitigate:** Build the session and question tables and policies in winter term, and test them with sample sessions.
- **Trigger:** Logging not working by the end of winter week 8.

## External Prerequisites

Everything the project needs that the team does not control. Each is also tracked as a risk above until it is resolved.

| Prerequisite | Risk | Needed by | Asked by | Asked on | Status |
| --- | --- | --- | --- | --- | --- |
| Drug data (300+ entries), supplied by Benjamin Philmus | R-12 | Week 1 of Spring 2027 | Aimee | December 6, 2026, by email | Asked, awaiting reply |
| Partner's time for the week 1 trial (design review, pronunciation scoring, CSV and edit form testing) | R-18 | End of week 1 of Spring 2027 | Aimee | December 6, 2026, by email | Asked, awaiting reply |
| Partner announcement and student recruiting channel | R-19 | Winter feedback sessions, and launch | Aimee | December 6, 2026, by email | Asked, awaiting reply |
| Partner agreement to the Definition of Shipped, including dates and targets | R-18 | Sunday of winter week 3 | Aimee | December 6, 2026, by email | Draft sent, awaiting reply |

## Closed
- R-1 Decided to be dynamic but for initial build for repo 1 its going to be static
- R-2 Team meetings for Fall 2026 were held on Wednesday's at 6:30pm on discord
- R-3 We decided on normal matching based system. With cards being simply clicked to match while being faceup. See RFC game choice. 
- R-4 Linter tools have been updated, and will be updated if necessary at the start of winter term.
- R-5 Files were organized at the time, but have become unorganized again. See R-6
- R-6 Documents are assigned per one person to update consistently. Will be checked during our weekly meetings.
- R-9 src folder has been sectioned into subfolders per members work.