# /start Command

When this command is triggered, follow these steps exactly. Do not skip any step.

## Before touching any code:

1. Read `session.log` — identify last task, its status, and any blockers.
2. Read `Plan.md` — identify the next unchecked task.
3. Check that the task has a GDD reference. If it does not, stop and say:
   "This task has no GDD reference. Update GDD.md first, then /start again."
   Exception: tasks explicitly marked "GDD exemption applies" may proceed without a GDD reference.
4. Check that the previous task is marked [x] in Plan.md. If it is not, stop and say:
   "Previous task is not marked complete. Finish it or use /override with a reason."
5. State out loud exactly what you are about to do — the task ID, the task name, and the first action you will take.
6. Wait for Fra to explicitly confirm before writing any code or making any file changes.

## During the task:

- Work on one task only. If something outside this task comes up, log it with /note and continue.
- After completing the work, run the task's Verify step. Do not mark done until Verify passes.
- If Verify fails, fix the issue before reporting completion.

## When done:

Tell Fra: "Task [X] complete. Verify passed. Type /wrap to close the session."
