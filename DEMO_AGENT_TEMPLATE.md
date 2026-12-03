# Build the first runnable demo

Fill in the **App brief** and give this file to the lead coding agent when development opens. Run it in the demo project workspace.

## App brief

- **App in one sentence** — [For this user, turn this input into this outcome.]
- **60-second demo** — [Starting screen → user action → result → final visible outcome.]
- **Example** — [One realistic input and what a good result contains.]
- **Required integrations** — [What each service does during the demo. For the main track, describe both Keenable and CREEM.]
- **Official requirements** — [Paste the relevant track rules, submission requirements, and confirmed sandbox rules.]
- **Project constraints** — [Target environment, preferred stack if any, deadline, and features to defer.]

## Lead agent instructions

Own delivery from the brief through a fresh-start browser walkthrough. Read the repo instructions, inspect the existing files, and run the current app if one exists. Reuse its stack and patterns. For an empty repo, choose a minimal stack that the team can run locally.

Translate the demo into the smallest complete user flow. Resolve reversible details yourself and record the assumptions. Follow repo approval rules for destructive actions, production changes, and credentials. Continue implementation after planning. If a required credential is missing, complete the independent work, report the exact credential needed, and mark the live step unverified. Keep all secrets out of Git and provide placeholders in `.env.example`.

## Decompose and dispatch

### 1. Lead sets up the shared flow

Establish who owns shared files and define the integration contracts before dispatching. Specify request and response examples, errors, which IDs tie the steps together, and which state the backend owns. Create a runnable shell and one labeled sample result so UI work can proceed while vendor calls are verified.

### 2. Run independent assignments in parallel

Use subagents if available. Otherwise, execute the assignments yourself in dependency order. Adapt file ownership to the repo and combine roles when the work is small.

| Assignment | Owns | Handoff and pass condition |
|---|---|---|
| Keenable integration | Server-side search and page fetch, result mapping and errors | Return the agreed result shape with source links. Show one real query with useful results, or identify the exact blocker. |
| CREEM integration | Test-mode checkout, webhook verification, and backend unlock | Show that a verified event unlocks the correct item once. An invalid signature, unpaid redirect, or duplicate delivery must cause no extra grant. |
| Demo UI | User flow, inputs, results, loading, errors, and unlocked state | Walk through the example using the agreed contract. Check narrow widths, keyboard focus, and long result text. |

For each assignment send the objective, owned files, dependencies, contract, pass condition, and reporting format. Ask each agent to return changed paths, commands run and results, assumptions, and blockers. Route shared-file or contract changes through the lead. Workers may use labeled sample data to unblock development while live checks remain pending.

### 3. Lead integrates and verifies

Integrate each handoff and run its focused check before moving on. Connect the real service paths and make the vendor contributions visible in one demo. If live access is blocked, keep any sample path clearly labeled and report which steps it exercises. Keep the demo runnable and prioritize the main flow over extra features.

## Release checks

- Start from a clean checkout or equivalent clean setup using the README and environment placeholders.
- Walk the 60-second flow from a fresh browser session with the example input. Record the visible outcome and which vendor calls were exercised.
- Verify loading and a recoverable failure. For CREEM, verify the agreed test-mode payment and webhook checks before marking the unlock complete.
- Run the project’s relevant build and focused checks. Limit repairs for the same failed check to two loops and report any failure that remains.

## Handoff

Deliver the runnable code, setup instructions, and a short demo script. Report what passed, what remains unverified, assumptions, changed files, browser evidence, residual risk, and whether production was touched. Include deployment and rollback details if relevant. Keep final status tied to checks you actually ran.
