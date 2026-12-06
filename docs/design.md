# Design

## 1. Overview

The Customizable Drug-Matching Study Game is a game-based study app for PharmD students preparing for their final licensing exam. It helps them practice relationships between generic drug names, trade names, receptor or pathway targeted, and disease treated. We use React and TypeScript, and the app runs in a web browser. Cloudflare Workers hosts the current frontend. Supabase provides the database and authentication used by the current code.

Items marked **(Planned)** are not yet implemented at the current commit.

Intended users:

- **Pharmacy students** play the game, on both computers and phones.
- **Administrators** or our project partner, who adds and edits drug content, including by bulk CSV import.

Technologies decided so far:

- **React** for the front end
- **TypeScript** for application code
- **Supabase** for backend data
- **Cloudflare** for primary frontend hosting

Functional and non-functional requirements are in [docs/requirements.md](requirements.md).

Our Rollback decision for CloudFlare can be found [here](https://docs.google.com/document/d/1HoQXkvBhDCyr2kreTyC6XONwZnpGja2nD393ma0HeHo/edit?usp=sharing ).

### Key assumption: anonymous, with no personal student data

The design rests most heavily on one assumption: the game is anonymous. There are no student accounts, profiles, per-student scores, or progress tracking, and no personal student data is collected. The persisted data is the public drug content supplied by the project partner and, once session logging is built (Planned), anonymous session records used for the success metrics in [docs/requirements.md](requirements.md): a random session ID, a device ID stored in the browser, and timestamps. The application stores no names, logins, or IP addresses. We confirmed the no-accounts scope with the partner. The anonymous session logging has not yet been reviewed with the partner.

This assumption drives several decisions: the access model is simple (anonymous reads of drug content, anonymous writes of their own session records once built, and drug content writes only by one administrator), game logic can safely run in the client, and no custom backend is needed.

If the scope ever changes (for example, progress tracking, spaced repetition, or per-user missed-drug lists), we will treat it as a new design decision rather than an incremental addition. It would require authentication, per-user access rules, a larger data model, and a privacy review.

### Game play

Each round shows 2–4 columns. Each column holds one field of the drug entries in that round (generic name, trade name, receptor or pathway targeted, and disease treated). The player matches the items across columns that belong to the same drug. The number of columns (2, 3, or 4) sets how many fields are matched at once. Rounds are built at runtime by sampling drug entries. The "simpler" and "more complex" modes are set by how many categories the player selects: matching two categories is the simpler mode, and matching all four is the more complex mode. Choosing three categories sits in between.

The grid and the four-choice gamemodes have different rules. If two drugs share a disease, the grid can accept either valid selection. The four-choice generator selects one valid drug for the cards and excludes the other from the wrong choices.

A game session consists of 3 rounds and ends when the player finishes the last round and sees the results screen (Planned; see §3, Session logging).

### Pronunciation

Each tile has a speaker button that reads the drug name aloud using the browser's text-to-speech (in progress). Drug names are hard for generic text-to-speech, so the team is improving pronunciation in two ways:

- **Pronunciation rules (in progress).** A pronunciation tester is run on a list of about 150 drugs. The rules are tuned on part of the list, and accuracy is measured on drugs not used for tuning. The project partner then scores a separate sample on the beta.
- **Per-drug correction (Planned).** The drug table gets a pronunciation override field (a respelling). An admin form lets the partner edit it and play the result before saving, so no one needs a code editor.

Browser voices differ between Chrome, Safari, and Firefox, so the same respelling can sound different in each. If this turns out to be a problem, pre-generated audio files are the alternative, at the cost of more setup. This is not decided yet.

## 2. Architecture

### Context diagram

```mermaid
flowchart LR
    student["Student"] --> app["React app on Cloudflare Workers"]
    app --> grid["Category selection and matching grid using sample drug records"]
    admin["Administrator"] --> login["Admin sign-in screen"]
    app --- login
    login --> auth["Supabase Auth"]
    terminal["Developer terminal"] --> api["Supabase Data API"]
    api --> db[("drug, trade_name, disease_use")]
    app -.-> logs[("session, question_log (Planned)")]
```
Notes on the diagram and Current work:

- Supabase provides the database and a generated API, so no separate custom backend server needed. Game logic (building a round, checking matches) runs in the React app. If some logic must run server-side (validating a large CSV import), it would be added as a Supabase function or database rule.
-  The team has created an initial Supabase project and added group members with Admin/Owner access. Database tables, application integration, and access policies are still in development.
- Cloudflare has been choosen instead of Vercel. This is because collaborating on Vercel with the free teir as a team had very limited capabilities, while Cloudflare has much better options.
- The admin portal is a protected section of the existing React and TypeScript web app. It is separate from the student-facing game and reachable only after the administrator signs in. It lets the project partner add, edit, and delete drug entries manually and import them in bulk from CSV.
- **Why a custom admin portal instead of Supabase's built-in CSV upload:** our data model uses separate tables linked by foreign keys, so terms can be related to each other. Supabase's upload tool loads one file into one table and cannot tell which columns belong in which table. The portal splits the uploaded CSV's columns into separate datasets, one per table, and writes each to the correct table with the correct relationships.
- **Validation before saving:** the portal runs validation scripts on the uploaded file before anything is sent to Supabase. Problems are reported by row and column (for example, "row 14, mechanism_of_action: empty"). Nothing is written until the file passes validation and the partner confirms the import.
- **Single-transaction write:** one upload touches several linked tables, so the portal sends the validated data to a Supabase function that inserts everything in one database transaction. If any insert fails, the whole import is rolled back, so a failure cannot leave partial or orphaned rows.
- Phone support is through the browser, so the UI must be responsive. Possibly need to be installable as a PWA is [TBD].

Current work:

| Component | Status and responsibility |
| --- | --- |
| Student web app | On main, students choose two to four categories, select one term per column, and press Check for matching feedback. The grid uses bundled sample drug records and supports read-aloud. |
| Question generator | Standalone logic and tests are on `main`. The generator takes related term pairs and can be exercised from a terminal. |
| Admin screen | The browser app has Supabase sign-in and sign-out. [PR #60](https://github.com/CamTcode/Drug-Matching-Game-Group-8/pull/60) proposes a CSV upload that writes to the three `temp_*` tables. The entry edit form with pronunciation preview is Planned. |
| Pronunciation | Read-aloud uses browser text-to-speech. A pronunciation tester and rule tuning are in progress. The per-drug override is Planned. |
| Session and question logging | Planned. See §3 and §4. |
| Load test | Planned. See §8. |
| Supabase Auth and Data API | The browser uses Supabase for sign-in. A separate read-only script requests one linked drug record from the Data API. |
| Postgres | The connected live project has three tables used by the read check, three linked tables targeted by the proposed CSV upload, and a separate flat table named `Temp Data`. See §4. |

### Proposed CSV Upload Flow
- Currently parses in the browser and writes rows to the `temp_*` tables. Validation location, duplicate behavior, and whether valid rows may be saved when another row fails is TBD

```mermaid
flowchart TD
    A["Admin uploads CSV"] --> B
 
    subgraph V["Validation: runs in Supabase function"]
        B{"Header row matches expected columns?"}
        B -- yes --> C["Parse rows<br/>multi-value cell delimiter: TBD"]
        C --> D{"Required fields present on this row?"}
        D -- yes --> E{"generic_name repeated earlier in this file?"}
        E -- no --> F{"generic_name already in database?"}
        F -- no --> OK["Row accepted"]
        F -- yes --> DUP["Duplicate in database:<br/>update existing or reject (TBD)"]
    end
 
    B -- no --> X["Reject whole file<br/>show header error"]
    D -- no --> R["Row rejected with reason"]
    E -- yes --> R
 
    OK --> P["Show per-row preview<br/>accepted / rejected + reason"]
    DUP --> P
    R --> P
    P --> G{"Admin confirms import?"}
    G -- no --> N["Nothing written"]
    G -- yes --> W["Write accepted rows to Postgres"]
    W --> S["Show per-row results"]
```
- Once the student grid reads live data, decide what message and retry option to show if the request fails or returns too few usable records.
- If Supabase fails then there would be no content to fill out the drug data and would be left blank giving no options to choose from for matching

## 3. Interfaces and Contracts

### Web app ↔ Supabase

The web app talks to Supabase through the Supabase JavaScript/TypeScript client library over HTTPS and for the Admin Sign in. The game reads should read drug entries; the admin portal should be able to read and write them. 

### Access control

Students are anonymous: they do not log in. They can read drug entries and, once session logging is built (Planned), insert and update their own anonymous session records. They cannot read session records.

Students do not log in to play. Row-level security (RLS) is enabled on the study tables, and the saved schema has anonymous `SELECT` policies. The administrator login exists. The intended editing policy is that only the authorized maintainer can write drug content. Verify effective permissions and public sign-up settings before describing that policy as complete. The policies for the session tables (anonymous insert and update without read) are Planned and need care, because anonymous updates must not let one player change another's record.

### Session logging (Planned)

The game records anonymous use so the success metrics in [docs/requirements.md](requirements.md) (SM-5 and SM-6) can be measured.

- **When a game starts:** insert a `session` row with a new random `session_id`, a `device_id` read from (or created in) the browser's storage, and `started_at`.
- **On each answer:** update `last_activity_at` on the session and write the question's start and answered times to `question_log`.
- **When the results screen appears:** set `ended_at`. A session is complete only when `ended_at` is set.
- **Abandoned sessions:** a session with a gap of more than 5 minutes between answers is abandoned, even if the player later finishes. Abandoned sessions are kept, not deleted, and are not counted as complete. Starting a new game creates a new session. How the abandoned status is set is an open question (§7).
- **Not collected:** names, logins, and IP addresses. Hosting services may log IP addresses in their own server logs. The project does not use those logs for metrics.

### Pronunciation edit form (Planned)

An admin-only form lets the partner edit a drug's pronunciation override and press Play to hear it before saving. It sits behind the same sign-in as the rest of the admin portal. Whether a CSV re-import keeps saved overrides is an open question (§7).

### CSV import format

The partner supplies a normal CSV with one row per drug and one column per field. The admin portal splits these columns into separate datasets, one per database table, so each is written to its table with the correct relationships (see Section 4).

| Column | Required | Notes |
|---|---|---|
| generic_name | yes | unique primary key candidate; The more medical name |
| trade_name | yes | The "brand" name or more common name |
| disease_use | yes | What the drug is used to commonly treat |
| mechanism_of_action | yes | How or what the drug targets for treament |

**Format rules**

**Saving and errors** The draft inserts the drug first, then uses its ID for the related rows. These are separate requests, so an error can leave earlier inserts saved. The final rules for multiple values, duplicate rows, and handling partial uploads are open.

**Partner support** Eventually will need to provide a clean example CSV and a short format sheet that explains how to save it from Excel as CSV UTF-8.

- Duplicate rule: `generic_name` must be unique within the file and must not already exist in the database for insert.
- Empty required cells are rejected.

**Where the rules come from.** We already have a sample of the partner's data, so the column rules and the multi-value convention are derived from it, and the sample is also used as a test case for the validator.

**(Possible) Error reporting method** The portal reports problems by row and column (for example, "row 14, mechanism_of_action: empty"). Nothing is saved until the whole file passes and the partner confirms the import. This is proposed but further agreement will be needed on design.

### TypeScript

The project uses TypeScript for application code. Shared interfaces and types should be used where components exchange structured data, in particular a `DrugEntry` type that matches the database row and the CSV columns. Document the mapping from CSV columns to database records and from database records to game categories when those paths are agreed.

## 4. Data Model

```mermaid
erDiagram
    DRUG ||--|{ TRADE_NAME : "has"
    DRUG ||--|{ DISEASE_USE : "is used for"
    DRUG ||--|{ MECHANISM : "targets"
    SESSION ||--o{ QUESTION_LOG : "records"

    DRUG {
        text generic_name PK
        text pronunciation_override "Planned"
    }

    TRADE_NAME {
        text trade_name
        text generic_name PK, FK
    }

    DISEASE_USE {
        text disease_use
        text generic_name PK, FK
    }

     MECHANISM {
        text mechanism_of_action
        text generic_name PK, FK
    }

    SESSION {
        uuid session_id PK "Planned"
        text device_id
        timestamptz started_at
        timestamptz last_activity_at
        timestamptz ended_at
    }

    QUESTION_LOG {
        uuid session_id FK "Planned"
        int question_number
        timestamptz started_at
        timestamptz answered_at
    }
```
The DRUG table stores each drug's generic name as its primary key, which uniquely identifies each drug. The generic_name field is also used as a foreign key in the TRADE_NAME, DISEASE_USE, and MECHANISM tables to connect their entries to the corresponding drug.

The related tables use composite primary keys consisting of generic_name and their respective information fields. This allows the same trade name, disease use, or mechanism of action to appear under different drugs while preventing duplicate entries for the same drug.

Drugs are not grouped into categories or decks. Each drug is a single entry with its corresponding fields: generic name, trade name, diseases treated, and receptor targeted. Every round is built by sampling from the full set of entries. If the partner later wants grouping (for example, by drug class or exam topic), we will treat it as a new design decision. The medical content comes from the project side, provided by the partner, so the team has to build the structure of the data, not its medical correctness.

The SESSION and QUESTION_LOG tables and the `pronunciation_override` field are Planned. They are not linked to any student, because the application has no student identity. `device_id` is a random value stored in the browser, so it identifies a browser, not a person.

Privacy: no personal student data is collected. The game is anonymous (see "Key assumption" in §1). The stored data is public drug content provided by the project partner and, once built, the anonymous session records described above. The single administrator login holds no student information. If accounts or progress tracking are ever added, this section must be revisited for authentication, data retention, and institutional privacy concerns (such as FERPA-type requirements).

## 5. Deployment
- Front end hosting: Cloudflare Workers.
  Data: a hosted Supabase.
- Walking skeleton: deployed at https://drug-matching-game-group-8.thomcamd.workers.dev/ (Cloudflare Workers). The deployed commit is shown in the Cloudflare deployment history.
- Production: Team Lead will have ownership of both accounts; all team members have access. The proposed schedule is a working version for the project partner to try by the end of week 1 of Spring 2027 and launch by the end of week 3, pending partner agreement.
- Preview: Cloudflare builds a branch preview for each pull request, so a reviewer can try changes before they reach students.
- Review gates: every change to `main` goes through a pull request that a teammate must review and approve before it is merged. Reviewers pay particular attention to changes to the database schema, access policies, authentication, and deployment configuration, because they are harder to undo.
- Capacity: the game must support 70 simultaneous players (requirements, NFR-5). This is verified by the load test in §8, which is Planned.
- Check before launch: Supabase and Cloudflare plan limits against the 70-player and 300-to-1,000-drug targets, who owns the Supabase project after the team's term ends (ADR-002, to be written). Deployment for mobile compatibility. CSV import works with partner access.
- Rollback: redeploy the previous front-end build. Try it once and record that it works. https://docs.google.com/document/d/1HoQXkvBhDCyr2kreTyC6XONwZnpGja2nD393ma0HeHo/edit?tab=t.0 

## 6. Deferred Decisions

- Game modes or features beyond the initial matching game. After first working version.
- Student accounts, progress tracking, or score persistence: not planned. The design assumes an anonymous game (see "Key assumption" in §1), so adding any of these would be a new design decision. Anonymous session records are the only exception, and they cannot identify a student.
- Performance or database optimization beyond what the load test shows is needed, until real content volume and usages are known.
- Installable (PWA) or offline use, until we know the process of deployment on mobile.
- Load-testing tool (k6, Locust, or Artillery): to be chosen before the first load test.
- iOS (Safari) and non-Chromium browser support: see requirements, open questions 1 and 2.
- Pre-generated audio instead of browser text-to-speech: only if browser voice differences prove to be a problem.

## 7. Open Technical Questions

- **Duplicates already in the database:** Decide on how to handle uploading duplicates in a file upload.
- **CSV staging:** Decide how approved content moves from the `temp_*` tables to the tables the live read check uses.
- **Data store and access:** Reconcile the Supabase implementation with the D1 decision and agree who owns the hosting and database accounts after handoff or how it will be handled.
- **Capacity:** Do the Supabase and Cloudflare plan limits cover 70 simultaneous players? Does the game load all drugs at once or query per question? The answer decides how much the database size matters.
- **Abandoned sessions:** Does the client mark a session abandoned when it detects a gap of more than 5 minutes, or is it computed from `question_log` timestamps when the metrics are calculated?
- **Pronunciation overrides and re-import:** Does a CSV re-import keep a saved pronunciation override? (requirements, open question 9)
- **Terminology:** The code and CSV use `mechanism_of_action`, the partner calls this field "receptor targeted," and requirements uses "receptor or pathway targeted." Decide on one label for the game and docs, and keep the database and CSV names consistent with it.

## 8. Development Workflow

### Linting [implemented]

Linting for TypeScript and React runs in CI automatically on a pull request and flags issues. The configuration is stored in the root directory in `package.json` and `eslint.config.mjs`. The team tested the configuration using files with known errors: the linter correctly identified files containing errors and passed after those errors were corrected.

Commands:

- `npm run lint`: Checks for linting problems.
- `npm run lint:fix`: Attempts to automatically fix supported linting problems.

### Testing [partially implemented]

GitHub Actions runs Vitest with coverage on every pull request. Matching tests use sample records, and admin sign-in and CSV tests simulate Supabase responses. Cloudflare builds a branch preview so a reviewer can try the web app before merge. The separate npm run check:supabase command verifies one live database read when run manually.

- `npm test` runs the test suite.
- `npm run test:coverage` runs the suite with coverage.
- `npm run check:supabase` runs the separate live read check.

### Load testing [Planned]

A load test simulates 70 players at once against the deployed app (requirements, NFR-5 and SM-7). It runs with at least 300 drugs loaded, and again with 1,000. The tool is not yet chosen (§6). Scripts and results will be kept in the repository in `load-tests/` (Planned; the folder does not exist yet). The test hits the team's own deployment only, and it counts toward the Supabase plan limits, so check them first.