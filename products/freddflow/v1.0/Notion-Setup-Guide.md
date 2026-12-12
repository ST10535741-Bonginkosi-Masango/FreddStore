# FreddFlow — Notion Setup Guide

FreddFlow v1.0 includes CSV imports to help you create a Notion workspace. This is an import-ready setup kit, not a pre-published Notion template link.

## 1. Import the databases

Create a Notion page named **FreddFlow**. Import each CSV as a separate database:
- `Projects.csv` → Projects
- `Tasks.csv` → Tasks
- `Goals.csv` → Goals

## 2. Set property types

### Projects
- Project ID: **Text**. Keep it as Text; do not convert it to a Notion Unique ID property.
- Project: Title.
- Desired Outcome: Text.
- Status: Select (Planning, Active, On hold, Complete).
- Start Date and Target Date: Date.
- Next Milestone: Text.
- Owner: Person or Text.

### Tasks
- Task ID: Text.
- Task: Title.
- Project ID: **Text** until Step 3 is complete; keep the imported values so they can be matched to Projects.
- Status: Select (Not started, In progress, Blocked, Done).
- Priority: Select. Create the options in this order: **High, Medium, Low**.
- Due Date: Date.
- Est. Hours: Number.
- Next Action / Notes: Text.
- Category: Select or Text.

### Goals
- Goal ID: Text.
- Goal: Title.
- Measure of Completion: Text.
- Target Date: Date.
- Project ID: **Text** until Step 3 is complete; keep the imported values so they can be matched to Projects.
- Next Step: Text.
- Status: Select (On track, At risk, Paused, Complete).

## 3. Create relations

In Tasks, add a new Relation property pointing to Projects. Match each task to the project with the same Project ID text. In Goals, add a new Relation to Projects and match the relevant project using the Project ID text. Do not convert or delete the original text properties until every relation has been checked. After checking every relation, you may hide the original Project ID text property.

## 4. Recommended views

- **Tasks — Open:** Status is not Done; sort by Due Date ascending and Priority descending. Because the Priority options were created High, Medium, Low in that order, descending select-option order places High first.
- **Tasks — Today:** Due Date is today and Status is not Done.
- **Tasks — Upcoming:** Due Date is within the next 7 days and Status is not Done.
- **Tasks — Blocked:** Status is Blocked.
- **Projects — Active:** Status is Active.
- **Goals — At Risk:** Status is At risk.

## 5. Dashboard page

Add linked views of Open Tasks, Active Projects and Goals — At Risk to the FreddFlow home page. Add a short text block for the weekly outcome and three priority outcomes.

## 6. Sample data and privacy

The supplied CSVs contain fictional examples. Replace them before using the workspace for real work. Do not add passwords, payment details or sensitive personal information. Verify property types and relations after import. FreddStore is not affiliated with or endorsed by Notion.
