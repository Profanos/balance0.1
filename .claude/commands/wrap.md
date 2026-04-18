# /wrap Command

When this command is triggered, do not fill in any field yourself.
Ask Fra for each piece of information explicitly, one question at a time.
Wait for the answer before asking the next question.

## Step 1 — Gather wrap fields, in order:

State the outcome from session context — summarize in one sentence what was completed and what was not. Then ask: "Is this correct, or do you want to change anything?"
— wait for confirmation —

Ask: "Confidence: High, Med, or Low — how solid is the work we just did?"
— wait for answer —

Ask: "One sentence — anything worth flagging for tomorrow? A blocker, a doubt, how you're feeling. Whatever matters most right now."
— wait for answer —

## Step 2 — Once all three answers are received, do this in order:

1. **Append** to `session.log` — do NOT overwrite it. Add a new entry at the bottom using this format:

   ```
   ---
   Date: YYYY-MM-DD
   Task: [task_id] — [task_name]
   Done: [one-sentence outcome]
   Next: [next task ID + name]
   Confidence: [high | med | low]
   Note: [Fra's one-sentence flag]
   ---
   ```

2. Mark the completed task in `Plan.md` with [x].
3. Update the Current Task line in `session.log` (the header section) to the next unchecked task.
4. Run this command in the terminal:
   `python3 .claude/discord_notify.py "BALANCE" "<done>" "<next_task>" "<note>" "<confidence>"`
   Where:
   - Project name is always `BALANCE` — this must match the key in `~/.env.discord` exactly.
   - `done` = the confirmed one-sentence outcome
   - `next_task` = task ID + name of the next unchecked task
   - `note` = Fra's one-sentence flag
   - `confidence` = high | med | low
5. **Archive check** — count the `---` log entries at the bottom of `session.log`. If there are 10 or more:
   - Move all entries **except the last 2** into `.claude/session.archive.log`, appending to it.
   - Leave the header block and the last 2 entries in `session.log`.
   - Add a line at the top of the moved block: `# Archived YYYY-MM-DD` before appending.
6. Confirm to Fra: "Session logged. Discord notified. Next task is [X]."

## Hard rules:

- Never wrap more than one task at a time. If multiple tasks were completed, wrap them individually starting from the earliest.
- Never skip the three questions. Never fill them in yourself.
- Never mark a task [x] before Verify has passed.
- Never overwrite session.log — always append. History must be preserved.
- If discord_notify.py exits non-zero, log the error in session.log, tell Fra it failed, and do not report success.
