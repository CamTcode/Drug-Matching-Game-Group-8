# Objective

Create a Pharmacy matching game using trade names, generic names, disease uses, and mechanisms of action so students can study for their NAPLEX in the spring.

## Key for Impact

- H = High
- M = Medium
- L = Low

## Risk Register

### R-7 — Technical, M/H

We have no formatter or linter in our CI pipeline. Although not detrimental, we are editing and work consistently on the same files. This can lead to messy looking code as we all have different ways of writing. 

- **Owner:** Aimee
- **Mitigate:** Begin research on a formatter or an addition to an existing tool
- **Trigger:** PR's become increasingly hard to read, to the point where it starts affecting how our work is graded. 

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

## Closed
- R-1 Decided to be dynamic but for initial build for repo 1 its going to be static
- R-2 Team meetings for Fall 2026 we're held on Wednesday's at 6:30pm on discord
- R-3 We decided on normal matching based system. With cards being simply clicked to match while being faceup. See RFC game choice. 
- R-4 Linter tools have been updated, and will be updated if necessary at the start of winter term.
- R-5 Files were organized at the time, but have become unorganized again. See R-6
- R-6 Documents are assigned per one person to update consistently. Will be checked during our weekly meetings.
- R-9 src folder has been sectioned into subfolders per members work.
