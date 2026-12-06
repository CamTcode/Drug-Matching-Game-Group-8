# Design

## 1. Overview

The Customizable Drug-Matching Study Game is a game-based study app for PharmD students practice relationships between generic drug names, trade names, mechanisms of action, and disease uses before their licensing exam. preparing for their final licensing exam. We use React and TypeScript and runs in a web browser. Cloudflare Workers hosts the current frontend. Supabase provides the database and authentication used by the current code. 

Intended users:

- **Pharmacy students** play the game, on both computers and phones.
- **Administrators** or our project partner, who adds and edits drug content, including by bulk CSV import.

Technologies decided so far:

- **React** for the front end
- **TypeScript** for application code
- **Supabase** for backend data
- **Cloudflare** for primary frontend hosting

Functional and non-functional requirements are in [docs/requirements.md](requirements.md)].

Our Rollback decision for CloudFlare can be found [here](https://docs.google.com/document/d/1HoQXkvBhDCyr2kreTyC6XONwZnpGja2nD393ma0HeHo/edit?usp=sharing ).

### Key assumption: anonymous and stateless

The design rests most heavily on one assumption: the game is anonymous and stateless. There are no student accounts, profiles, scores, or progress tracking, and no student data is collected. The only persisted data is the public drug content supplied by the project partner. We confirmed this with the partner.

This assumption drives several decisions: no privacy review is needed, the access model is simple (anonymous reads, writes only by one administrator), game logic can safely run in the client, and no custom backend is needed.

If the scope ever changes (for example, progress tracking, spaced repetition, or per-user missed-drug lists), we will treat it as a new design decision rather than an incremental addition. It would require authentication, per-user access rules, a larger data model, and a privacy review.

### Game play

Each round shows 2–4 columns. Each column holds one field of the drug entries in that round (generic name, trade name, mechanism of action, disease use). The player matches the items across columns that belong to the same drug. The number of columns (2, 3, or 4) sets how many fields are matched at once. Rounds are built at runtime by sampling drug entries. The "simpler" and "more complex" modes: [TBD, define here or in [docs/requirements.md](requirements.md)].

The grid and the four-choice gamemodes have different rules. If two drugs share a disease, the grid can accept either valid selection. The four-choice generator selects one valid drug for the cards and excludes the other from the wrong choices.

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
| Admin screen | The browser app has Supabase sign-in and sign-out. [PR #60](https://github.com/CamTcode/Drug-Matching-Game-Group-8/pull/60) proposes a CSV upload that writes to the three `temp_*` tables. |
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

Students are anonymous: they do not log in and can only read drug entries.

Students do not log in to play. Row-level security (RLS) is enabled on the study tables, and the saved schema has anonymous `SELECT` policies. The administrator login exists. The intended editing policy is that only the authorized maintainer can write. Verify effective permissions and public sign-up settings before describing that policy as complete.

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

    DRUG {
        text generic_name PK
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
```
The DRUG table stores each drug's generic name as its primary key, which uniquely identifies each drug. The generic_name field is also used as a foreign key in the TRADE_NAME, DISEASE_USE, and MECHANISM tables to connect their entries to the corresponding drug.

The related tables use composite primary keys consisting of generic_name and their respective information fields. This allows the same trade name, disease use, or mechanism of action to appear under different drugs while preventing duplicate entries for the same drug.

Drugs are not grouped into categories or decks. Each drug is a single entry with its corresponding fields: generic name, trade name, diseases treated, and receptor targeted. Every round is built by sampling from the full set of entries. If the partner later wants grouping (for example, by drug class or exam topic), we will treat it as a new design decision. The medical content comes from the project side, provided by the partner, so the team has to build the structure of the data, not its medical correctness.

Privacy: no student data is collected. The game is anonymous (see "Key assumption" in §1), and the only stored data is public drug content provided by the project partner. The single administrator login holds no student information. If accounts or progress tracking are ever added, this section must be revisited for authentication, data retention, and institutional privacy concerns (such as FERPA-type requirements).

## 5. Deployment
- Front end hosting: Cloudflare.
  Data: a hosted Supabase.
- Production: Team Lead will have ownership of both accounts; Project partner has a loose requirement to target a working model by the end of Spring 2027.
- Check before launch: Supabase plan limits, who owns the Supabase project after the team's term ends (ADR-002, to be written). Deployment for mobile compatibility. CSV import works with partner access.
- Rollback: redeploy the previous front-end build. Try it once and record that it works. https://docs.google.com/document/d/1HoQXkvBhDCyr2kreTyC6XONwZnpGja2nD393ma0HeHo/edit?tab=t.0 

## 6. Deferred Decisions

- Game modes or features beyond the initial matching game. After first working version.
- Student accounts, progress tracking, or score persistence: not planned. The design assumes an anonymous, stateless game (see "Key assumption" in §1), so adding any of these would be a new design decision.
- Performance or database optimization, until real content volume and usages are known.
- Installable (PWA) or offline use, until we know the process of deployment on mobile.

## 7. Open Technical Questions

- **Duplicates already in the database:** Decide on how to handle uploading duplicates in a file upload.
- **CSV staging:** Decide how approved content moves from the `temp_*` tables to the tables the live read check uses.
- **Data store and access:** Reconcile the Supabase implementation with the D1 decision and agree who owns the hosting and database accounts after handoff or how it will be handled.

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
