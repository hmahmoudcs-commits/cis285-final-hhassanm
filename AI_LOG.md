# AI Assistance Log

## Step 1: Setup

Tool: ChatGPT

Used AI to troubleshoot the Codespace application
and port forwarding. Restarting the development
server and forwarding port 3000 again resolved
the connection issue.

## Step 2: Planning

Tool: ChatGPT

Prompts and tasks:

- Inspect the existing Prisma schema and generate
  a PlantUML data model diagram.
- Inspect the application directory structure and
  generate an architecture diagram.
- Examine the existing expense procedures and
  trace the expense creation request.
- Design the Close a Group feature with functional
  requirements, database changes, API changes,
  UI changes, and a sequence diagram.

AI produced the architecture diagram, data model
diagram, sequence diagram, and feature plan based
on the existing repository information.

F1 implementation and verification results are
recorded in Step 3 below.

## Step 3: F1 Implementation — Close a Group

Prompt:

> Read `docs/final/feature-plan.md` and implement F1: Close a Group on the
> current feature branch. Add the Prisma field and migration, `groups.setClosed`,
> closed-group expense guards including recurring generation and group/participant
> safeguards, UI controls/banner, at least three Jest tests, an idempotent
> `final-demo` seed available in fresh Codespaces, run Jest and TypeScript checks,
> and record actual results. Do not modify `.devcontainer/` or existing
> migrations, and do not commit or push.

Results:

- Implemented `Group.isClosed`, the additive migration, tRPC mutation, and UI
  controls/banner.
- Added server-side guards for expense writes, recurring expense generation,
  wrong-group expense IDs, and participant deletion from closed groups.
- Closed-group expense rejections use a precondition error surfaced in the
  expense form, and group controls use the message catalog.
- Added a repeatable `seed:demo` script. The existing Codespace post-create hook
  runs it automatically when the npm script exists; no `.devcontainer/` files
  were modified.
- Applied migration `20261201000000_add_group_closed_status` successfully.
- `npm run seed:demo` succeeded twice, confirming repeatability.
- Six focused Jest unit tests cover closed-group expense creation, editing,
  deletion, participant deletion, forged group IDs, and recurring generation.
- `npm test`: passed (42 suites, 522 tests).
- `npm run check-types`: passed.

Manual feature verification (reported by the project author):

- Closing and reopening a group both worked.
- The Closed banner appeared and persisted after refreshing.
- Creating, editing, and deleting expenses while closed were rejected.
- Creating expenses worked again after reopening.

Fresh Codespace verification: `.devcontainer/post-create.sh` creates `.env`,
then `npm ci` runs the `postinstall` migration and client generation before
the script checks for and runs `npm run seed:demo`. That script imports
`dotenv/config`, connects using `POSTGRES_URL_NON_POOLING` (falling back to
`POSTGRES_PRISMA_URL`), and upserts `final-demo`. The same seed command succeeded
twice against the configured database.

## Step 4: README and Final Test Count

Prompt: Update the CIS 285 Final Project section with the student name, feature
plan, pull request, Codespace demo steps, and original Spliit credit; preserve
the existing README content and verify the recorded test count.

`npm test` was rerun: 42 suites and 522 tests passed. The README, feature plan,
and this log all report the same result.
