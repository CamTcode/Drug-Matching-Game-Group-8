# Requirements

## Problem statement

PharmD students preparing for their final licensing exam need to practice the relationships between drug names, the receptors or pathways drugs target, and the diseases they treat. This project is a customizable, game-based study application for them, to be rolled out in Spring 2027, ahead of the Summer 2027 licensing exam.

Items marked **(Planned)** are not yet implemented at the current commit.

## Functional requirements

### Matching game

- **FR-1**: A learner chooses 2, 3, or 4 information categories for a matching activity. The categories are generic drug name, trade (brand) name, disease treated, and receptor or pathway targeted.
  Acceptance: choosing N categories produces a matching activity with exactly N columns, for N = 2, 3, and 4.
- **FR-2**: A learner chooses which of the four categories they want to study.
  Acceptance: a question uses only the categories the learner selected.
- **FR-3**: Each generated question contains no duplicate answers within that question.
  Acceptance: no question contains the same answer twice in any column.
- **FR-4**: The relationships between a drug's records, names, receptors or pathways, and diseases are preserved when a question is generated, so a correct match is always a true relationship.
  Acceptance: for every generated question, each correct pairing exists in the stored drug data.

### Administration and data updates

- **FR-5**: A non-technical person adds, edits, and removes drug information through an administrative page, without a developer.
  Acceptance: A new drug missing a required field is rejected with the field named. The maintainer completes all three tasks using only the guide, with no developer help.
- **FR-6**: An administrator imports drug information in bulk from a CSV file with the columns generic name, trade name, disease treated, and receptor or pathway targeted. *(Planned)* *File format and error behavior are open questions.*
  Acceptance: Importing a valid CSV saves every row and shows the count imported, while invalid or duplicate rows are rejected with their row number and reason and leave existing entries unchanged.

### Pronunciation

- **FR-7**: Each tile in the matching grid has a speaker button that reads the drug name aloud. *(In progress)*
  Acceptance: pressing the speaker button on a tile speaks that drug's name. On a sample of drugs not used to tune the pronunciation rules, the project partner marks each pronunciation acceptable or not acceptable, and the share marked acceptable meets a target agreed with the partner (open question 5).
- **FR-8**: An administrator corrects how a drug name is pronounced and hears the result before saving. *(Planned)*
  Acceptance: after an administrator saves a correction, the speaker button uses the corrected pronunciation, and the administrator can play it before saving.

## Non-functional requirements

- NFR-1 (Must: a game that doesn't fit a phone screen fails a confirmed priority): Every game screen is fully usable, at widths from 360 px to 1920 px, by touch on a phone or tablet and by mouse and keyboard on desktop.
- NFR-2 (Must: Chromium on mobile and desktop is the stated platform target): A full round completes with no errors on the latest stable versions of Chrome and Edge on desktop and the latest Chrome on Android. Open: every iPhone browser uses WebKit, so iOS support needs a decision. Proposed wider target, not yet verified: current Chrome, Safari, Firefox, and Edge on phones, tablets, and computers (open questions 1 and 2).
- NFR-3 (Must: a confirmed priority is that the maintainer can update content): A non-technical maintainer adds, edits, removes, and bulk-imports drug entries without code changes or a redeploy.
- NFR-4 (Must: customization is a confirmed priority): A learner starts a round with 2, 3, or 4 categories, and can change categories between rounds without reloading.
- NFR-5 (Must: the class is about 70 students, and all of them may play at once, such as the night before the exam): The deployed application supports 70 simultaneous players with no errors and with responsive gameplay. *(Planned)*
  Acceptance: a load test simulating 70 simultaneous players against the deployed application, with at least 300 drugs loaded, completes with no errors and within the response time set in open question 10. The load-test scripts and results are kept in the repository.
- NFR-6 (Must for 300 drugs; 1,000 is a goal, not a commitment): The database holds at least 300 drugs and the game works correctly with them. *(Planned)*
  Acceptance: the same load test as NFR-5 is also run with 1,000 drugs loaded, and the result is reported.

## Constraints

- **C-1**: Rollout is targeted for Spring 2027, ahead of the Summer 2027 licensing exam. The proposed schedule is a working version for the partner to try by the end of week 1 of Spring 2027 and launch by the end of week 3 (pending partner agreement, open question 7).
- **C-2**: Drug content comes from the project partner, Benjamin Philmus, who is supplying at least 300 entries. Delivery date and format are not yet confirmed (open question 8).
- **C-3**: The application must be successfully deployed.
- **C-4**: The project starts from nothing. There is no existing application, development workflow, or codebase to inherit.
- **C-5**: The application will use Supabase for a database to store drug information, chosen for its flexibility with CSV import, and Cloudflare to host and deploy the site. This is a decided technology choice. Whether the plan limits of each service cover 70 simultaneous players is not yet verified (see NFR-5).

## Success metrics

All targets below are proposed and pending agreement with the project partner. The instrumentation for SM-5 and SM-6 is **(Planned)** and is to be live by the end of week 1 of Spring 2027.

- **SM-1: Deployed in time.** A working version is live and reachable by learners by the end of week 3 of Spring 2027 (proposed), ahead of the Summer 2027 licensing exam.
- **SM-2: Works on every supported platform.** The full matching game, from choosing categories to finishing a round, completes without error on a Chromium browser on desktop and on a Chromium browser on a phone.
- **SM-3: Maintainer can update content unaided.** The intended maintainer adds a drug, edits a drug, removes a drug, and completes a bulk CSV import without help from a developer. This includes correcting a pronunciation (FR-8).
- **SM-4: Learners can customize their study.** A learner picks 2, 3, and 4 categories, chooses which categories to study, and plays both the simpler and more challenging modes.
- **SM-5: Student use.** At least 50 distinct devices complete at least one session within 4 weeks of launch. Measured from session records in Supabase: an anonymous session ID, a device identifier stored in the browser, a start timestamp, a last-activity timestamp updated on each answer, and an end timestamp written when the results screen appears.
- **SM-6: Healthy engagement.** The median completed session lasts 5 to 15 minutes, and no more than 25% of sessions are abandoned. Measured from the same session records plus a Supabase table logging when each question starts and when it is answered.
- **SM-7: Concurrent capacity.** All 70 simulated players play at once with no errors and the game stays responsive, with at least 300 drugs loaded. The same test is also run with 1,000 drugs and the result reported. Measured as described in NFR-5, first by the end of week 1 of Spring 2027 and again before launch.

### Definitions for SM-5 and SM-6

- **Session**: begins when a player starts a game and consists of 3 rounds.
- **Complete**: the player finishes the last round and sees the results screen.
- **Abandoned**: a session with no answer for 5 minutes. Abandoned sessions are kept in the data but not counted as complete, even if the player later finishes. Starting a new game begins a new session with fresh timestamps.
- **Student use is an approximation.** It counts distinct browsers or devices, not students. One student using several devices or clearing browser data can inflate the count, and students sharing a computer can deflate it. Results are reported as "distinct devices," never as "students."
- **Data collected**: only the anonymous records listed above. No names, logins, or IP addresses are collected by the application.

## Non-goals

- Game modes other than matching, such as flashcards, timed quizzes, or multiplayer. The partner's confirmed scope is the matching game and its simpler and harder modes.
- Student accounts, sign-in, progress tracking per student, scores, or leaderboards. The app collects no personal learner data. It stores only the anonymous session records defined above, which are used for the success metrics and cannot identify a student. If accounts are added later, revisit the privacy section of the design.
- Exact counts of individual students. The metrics count distinct devices (see the definitions above).
- Offline use or installing the game as an app (PWA). Deployment on mobile isn't settled, and the confirmed requirement is that the game works in a mobile browser.
- Native iOS or Android apps. Mobile support comes from a responsive web app.

## Open questions

| # | Question | Owner | Answer needed by |
|---|----------|-------|------------------|
| 1 | Is iOS supported? Every iPhone browser uses WebKit, so the Chromium target in NFR-2 can't be met there. Is Safari on iOS in scope, or is iOS excluded? | Camden | Decision finalized for how the cards are going to be displayed |
| 2 | Are non Chromium browsers supported? | Camden | When the cards are going to be displayed |
| 5 | What share of pronunciations on the held-out sample must be acceptable for FR-7 (for example, 90%)? | Aimee | Winter week 1 partner meeting |
| 6 | Does the partner agree to the proposed dates (trial by the end of week 1 and launch by the end of week 3 of Spring 2027)? | Aimee | Winter week 1 partner meeting |
| 7 | When will the partner deliver the 300+ drug entries, and in what format? | Olivia | Winter week 1 partner meeting |
| 8 | What response time counts as "responsive" in NFR-5? | Aimee | Before the first load test |

## Closed questions

| # | Question | Owner | Answer |
|---|----------|-------|------------------|
| 3 | How is the admin page protected so learners can't edit content? | Olivia | Authenticated login page |
| 4 | What exact date counts as the end of Spring 2027 for SM-1? | Aimee | Partner was not sure and said only "by early spring term." The team proposed the end of week 3 of Spring 2027 (open question 7). |