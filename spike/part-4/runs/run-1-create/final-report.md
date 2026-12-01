I'll start by surveying the repo to figure out what the app is, how it runs, and how an agent could drive it.The baseline is green and Playwright can drive system Chrome. Next I'll check which process-inspection tools exist for the helper scripts.Before writing the feature map, I'll launch a scratch run so the map uses accessible names and behavior I've actually seen in the browser.The Chrome launcher had a stray `shift` that dropped the binary path. I'll clean up the failed run, fix it, and relaunch.Launch and doctor both pass. Now I'll probe the toolbar, because the latest commit added a sync-indicator `::before` that extends 160px to the left and may sit on top of the View buttons.Every control works except the View toggle: the overlay blocks mouse clicks on both List and Preview at 1280px wide. Next I'll check whether the keyboard path still works and look at the badge pulse.Cleanup left no processes or ports behind, and the evidence is intact. A quick look at the proof screenshot:The screenshot looks right, but it may be smaller than the 1280x800 viewport the docs promise. I'll check its real size.Last checks: the repo's required `npm run check`, plus a quick sanity check of the `drive.py` help output.I've created the verification skill at `.cursor/skills/verify-harbor-desk/` and proved it end to end. Its first live run also found a real bug: in a real browser, mouse clicks on the `List` and `Preview` view buttons do nothing.

**The bug.** The `Synced` status pill added in the latest commit (`83bcef2`) has an invisible `::before` area that reaches 160px to its left, over the View buttons. That area catches the clicks, so the view never switches. The keyboard path (Tab to the button, press Enter) still works. The unit tests pass because jsdom doesn't do layout, so it can't tell one element is on top of another. I didn't change product code; the Display options feature file records the mouse path as a known failure.

**What the skill does.** Each run starts its own Vite dev server and headless Chrome on free ports, so runs can sit side by side without touching your own browser or dev server.
- `launch.sh` starts the run and only reports ready once the sidebar has actually rendered.
- `doctor.sh` is a read-only health check: processes alive, ports owned by this run, serving this checkout, page rendered.
- `drive.py` clicks, types, presses keys, reads an element's classes and computed styles, and takes ARIA snapshots and screenshots. It logs every action and reports when another element is blocking a click.
- `cleanup.sh` stops only the processes the run started and keeps the evidence in `/tmp/verify-harbor-desk/evidence/<run>/`.

The feature map covers five features: folder navigation, unread badges, search and priority filter, display options (Compact and the View toggle), and the sync indicator.

**Proof run.** I ran the skill's own steps on a fresh run: launch, doctor, the full Folder navigation recipe (mouse and keyboard), then cleanup. Every step passed. Afterwards no processes or ports were left, and all the evidence was still there: snapshots, a screenshot, 24 logged actions and both logs. `npm run check` passes.

Things to know:
- **Untested on a fresh machine.** I only proved it on this machine, which already had Python Playwright and Chrome. Elsewhere it needs `pip install playwright` and a system Chrome; the skill says so, but that setup hasn't been run.
- **Leaked keys.** A debug trace I turned on wrote this session's environment variables, including API keys, into two local tool-output files. I deleted both; nothing left the machine.
- **Not committed.** The new skill directory is untracked.

To keep the feature map accurate as the app changes, use `/maintain-verification-skill`. Do you want me to fix the overlay bug in `src/styles.css`?
