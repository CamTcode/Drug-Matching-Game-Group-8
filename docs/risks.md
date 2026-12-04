# Objective

Create a Pharmacy matching game using trade names, generic names, disease uses, and mechanisms of action so students can study for their NAPLEX in the spring.

## Key for Impact

- H = High
- M = Medium
- L = Low

## Risk Register

### R-1 — Team, H/H

Many documents have become outdated inside of the repo and need to be updated for Checkpoint 2.

- **Asked:** Needs to be done by 12/4/26 
- **Owner:** Olivia
- **Mitigate:** Review current documents and compare it to the most recent PR's. Discuss with team about what needs to be changed.
- **Trigger:** Documents stay unedited, or members don't know which documents they need to change and some become outdated.

### R-2 — Technical, M/H

We have no formatter or linter in our CI pipeline. Although not detrimental, we are editing and work consistently on the same files. This can lead to messy looking code as we all have different ways of writing. 

- **Owner:** Aimee
- **Mitigate:** Begin research on a formatter or an addition to an existing tool
- **Trigger:** PR's become increasingly hard to read, to the point where it starts affecting how our work is graded. 

### R-3 — Business, M/M

Our supabase will pause due to inactivity as we are on the free tier and it's currently undecided how we are going to deal with this. Our website can't query the database while it's paused, causing it to fail completely. 

- **Owner:** Camden
- **Mitigate:** Research into different methods of how to solve this, including contacting our partner about it. 
- **Trigger:** Goes undecided before winter term and our best time to test different methods (when most of us will be on break), is wasted. 

### R-4 — Technical, L/L

Our src folder is beginning to become bloated with all of our different files accumulating inside. We need to separate them into separate folders and update imports for clarity. 

- **Owner:** Aimee
- **Mitigate:** Hold accountability to owners of files that haven't been organized by 12/5/26, sending a message in the discord.
- **Trigger:** Files remain unorganized up to the day of our Checkpoint 2, being rushed last minute. 

