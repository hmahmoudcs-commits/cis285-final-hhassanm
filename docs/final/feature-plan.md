# Feature Plan: Close a Group (F1)

## 1. Existing System

### Architecture

The existing architecture is documented in
design/final/architecture.puml.

Spliit uses Next.js and React for its frontend. Users
interact with pages and reusable components located in
src/app and src/components. The frontend communicates
with the backend through tRPC procedures. Shared
validation and application logic are located in src/lib.
Prisma connects the application to PostgreSQL.

### Data Model

The existing data model is documented in
design/final/data-model.puml.

A Group contains participants, expenses, and activities.
Each expense belongs to a group and has a participant
who paid for it. ExpensePaidFor connects expenses to
the participants responsible for their shares. Categories,
documents, and recurring expense links provide additional
expense information. The database also uses enums to
represent split modes, recurrence rules, and activity types.

### Request Trace: Adding an Expense

1. The user enters expense information in
   src/app/groups/[groupId]/expenses/expense-form.tsx.
2. create-expense-form.tsx submits the values using
   trpc.groups.expenses.create.useMutation().
3. src/trpc/routers/groups/expenses/create.procedure.ts
   validates the request using Zod and expenseFormSchema
   from src/lib/schemas.ts.
4. The procedure calls createExpense in src/lib/api.ts.
5. The application uses Prisma to store the expense
   and associated information in PostgreSQL.
6. The procedure returns the expense ID. The frontend
   invalidates the expense and statistics queries and
   navigates back to the group.

## 2. Existing Code I Will Change

- prisma/schema.prisma: Defines the database models.
- src/lib/api.ts: Contains group and expense operations.
- src/trpc/routers/groups/index.ts: Registers group
  procedures.
- src/trpc/routers/groups/get.procedure.ts: Retrieves
  group information, including the new status if needed.
- src/trpc/routers/groups/expenses/create.procedure.ts:
  Handles expense creation requests.
- src/trpc/routers/groups/expenses/update.procedure.ts:
  Handles expense editing requests.
- src/trpc/routers/groups/expenses/delete.procedure.ts:
  Handles expense deletion requests.
- src/app/groups/[groupId]/group-header.tsx:
  Displays the group header and navigation.
- src/app/groups/[groupId]/current-group-context.tsx:
  Provides current group information to components.
- messages/en-US.json: Stores English UI messages.

A new setClosed procedure and unit tests will also
be added. Existing expense procedures may remain
unchanged if the shared API enforces the restriction.

## 3. Requirements

### FR-01: Close a Group

Given an open group,
When a user selects Close group,
Then the group is marked as closed in the database
and a Closed banner is displayed.

### FR-02: Reopen a Group

Given a closed group,
When a user selects Reopen group,
Then the group becomes open and expense operations
are allowed again.

### FR-03: Prevent Expense Creation

Given a closed group,
When a user attempts to create an expense,
Then the server rejects the request and no expense
is created.

### FR-04: Prevent Expense Editing

Given a closed group,
When a user attempts to edit an expense,
Then the server rejects the request and the existing
expense remains unchanged.

### FR-05: Prevent Expense Deletion

Given a closed group,
When a user attempts to delete an expense,
Then the server rejects the request and the expense
remains in the database.

### NFR-01: Backward Compatibility

Existing groups must remain open by default.
Existing features must continue working, and all
unit tests and TypeScript checks must pass.

### Out of Scope

- New authentication or administrator roles.
- Notifications when a group is closed.
- Automatically closing groups on a schedule.
- Changes to expense splitting calculations.
- Redesigning the application.

## 4. Design

### Database

Add the following field to the Group model:

    isClosed Boolean @default(false)

The migration will be named add_group_closed_status.

Existing groups will remain open after the migration.

### API

Add a tRPC mutation called groups.setClosed.

The input contains:

- groupId: A nonempty string.
- isClosed: A Boolean.

Zod will validate the input. The server will verify
that the group exists and update its status using
Prisma.

The createExpense, updateExpense, and deleteExpense
operations will enforce the closed-group restriction
on the server before modifying expense data.

All other expense-writing paths, including recurring
expense generation, will be inspected so closed groups
cannot receive unintended expense changes.

### User Interface

Add a Close group button to the existing group header.
When the group is closed, replace it with a Reopen group
button and display a visible Closed banner.

Existing expenses and balances remain available for
viewing. Expense modification attempts display a
clear error when the group is closed.

UI sketch:

    Test Group               [Close group]
    Expenses | Balances | Stats

    Test Group              [Reopen group]
    CLOSED - Expenses cannot be modified.
    Expenses | Balances | Stats

### Sequence Diagram

The proposed feature interaction is documented in
design/final/sequence.puml. It shows the communication
between the user interface, tRPC, Prisma, and PostgreSQL
when closing a group, rejecting an expense, and reopening
the group.

## 5. Planned Testing

- Closing a group updates its status.
- Reopening a group restores expense operations.
- Creating an expense in a closed group is rejected.
- Editing an expense in a closed group is rejected.
- Deleting an expense in a closed group is rejected.
- Existing groups continue working normally.

At least three Jest unit tests will be added.
Manual testing will verify the user interface.

## 6. Implementation and Actual Results

- Added `Group.isClosed` with a default of `false` and applied migration
  `20261201000000_add_group_closed_status` to the configured database.
- Added `groups.setClosed`, group header Close/Reopen controls, and a visible
  closed status banner. Expense mutation failures show a destructive toast,
  and the new controls use the English message catalog with locale fallback.
- Expense creation, editing, and deletion now reject closed groups. Expense
  lookups are scoped to both the expense and group IDs, preventing a forged
  group ID from targeting another group's expense. Recurring expense
  generation skips closed groups. Group edits cannot delete participants while
  the group is closed.
- Added idempotent `npm run seed:demo` data for group `final-demo`, three
  participants, and three expenses. The existing Codespace post-create hook
  detects and runs the script after migrations. The seed succeeded twice.
- Six Jest unit tests cover closed-group expense creation, editing, and
  deletion; participant deletion protection; group-ID scoping; and excluding
  closed groups from recurring expense generation.
- `npm test`: passed, 42 suites and 522 tests.
- `npm run check-types`: passed (`tsc --noEmit`).
- `npm run seed:demo`: passed twice against the configured database.
- `prisma migrate deploy`: passed and applied the new migration.
- Manual UI testing passed: closing a group works; the Closed banner appears
  and persists after refresh; expense creation, editing, and deletion are
  rejected while closed; reopening works; and expense creation works again
  after reopening.

## Test Results Table

| Requirement | Test | Result |
|---|---|---|
| FR-01 | Close group and display Closed banner | Pass |
| FR-02 | Reopen group and restore expense operations | Pass |
| FR-03 | Reject expense creation while closed | Pass |
| FR-04 | Reject expense editing while closed | Pass |
| FR-05 | Reject expense deletion while closed | Pass |
| NFR-01 | All 522 tests and 42 test suites pass | Pass |
| NFR-01 | TypeScript checks | Pass |
| Additional | Demo seed repeatability | Pass |
| Additional | Database migration | Pass |
| Additional | Recurring expense protection | Pass |

