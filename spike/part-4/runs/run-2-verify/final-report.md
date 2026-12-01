I'll read the verify-harbor-desk skill first and follow it.The recipe warns of a known mouse-path blocker at 1280px (the `Synced` indicator covering the View group). I'll launch a run and check for myself.Run is up and doctor passes (the commit can't be reported because this workspace isn't a git repo). Now I'll go through the view-toggle recipe on the mouse path.The keyboard path works in both directions. I'll look at the screenshots, then clean up the run.**Mouse users can't switch between List and Preview.** Clicking `Preview` or `List` doesn't reach the button because the `Synced` status indicator is catching the click. The keyboard path does work in both directions. This matches the known bug described in the skill's display-options recipe. I tested at the default 1280px width.

**Mouse path: fails**
- Before clicking, `List` was active: its class was `view-btn is-active`, `aria-pressed` was `true`, and the background was `rgb(47, 111, 173)`. `Preview` had `aria-pressed=false` and a white background. The page said "Showing a list of messages."
- Clicking `Preview` timed out after 5 seconds. The blocker reported was: `<span role="status" data-testid="sync-indicator" class="sync-indicator is-online">Synced</span> intercepts pointer events`.
- After the click attempt nothing had changed. `Preview` still had no `is-active` class and `aria-pressed=false`, `List` was still active, and the text still said "Showing a list of messages."
- Clicking `List` was blocked by the same element.
- In the screenshot, `Synced` sits about 25px to the right of `Preview` and looks clear of it. The recipe says the indicator has an invisible `::before` area reaching 160px to its left, which would explain this. I didn't measure that area myself.

**Keyboard path: works**
- I clicked the search box and pressed Tab four times, which moved focus to `Preview`. Pressing Enter made `Preview` active (`view-btn is-active`, `aria-pressed=true`, background `rgb(47, 111, 173)`). `List` went back to a white background, and the text changed to "Showing the preview pane."
- Shift+Tab moved focus to `List`, and Enter switched back: `List` was active and highlighted, `Preview` went white, and the text returned to "Showing a list of messages."

**Evidence** is in `/tmp/verify-harbor-desk/evidence/hd-141730/`:
- `display-options/mouse-preview-attempt.png` shows the page after the blocked click, still on List.
- `display-options/keyboard-preview.png` and `keyboard-preview.aria.yml` show Preview active after the keyboard switch.
- `display-options/final.png` and `final.aria.yml` show the page back on List.
- `actions.jsonl` records every command, its exit code and the resulting element state.
- `logs/vite.log` and `logs/chrome.log` are the server and browser logs. The app's console showed only Vite and React DevTools messages, with no errors.

The run has been shut down and removed. This workspace isn't a git repo, so I can't say which commit was tested; the health check also reported uncommitted changes in `src`. I didn't change any code.
