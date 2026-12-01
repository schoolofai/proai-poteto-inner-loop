I'll find the sync indicator's styles and the toolbar layout in the source.Nothing documents why that area exists, so I'll keep the element and only make it ignore clicks with `pointer-events: none`. That's the smallest change and doesn't affect how anything looks.`npm run check` passes. Next I'll start a fresh verify run and repeat the mouse path in both directions, also checking that `Synced` itself still shows correctly.Both mouse clicks now go through. I'll look at the screenshots and shut the run down.Fixed: mouse users can now switch between List and Preview. I re-ran the verify skill on the real app in headless Chrome, and both clicks work at the default 1280px width.

**The fix** is one line in `src/styles.css`. The `Synced` indicator has an empty, invisible `::before` area that reaches 160px to its left, over the View buttons. I kept that area and made it ignore clicks:

```css
.sync-indicator::before {
  content: "";
  position: absolute;
  inset: -12px -12px -12px -160px;
  pointer-events: none;
}
```

Nothing in the repo explains why the area exists, so I didn't remove it. If it has no purpose, deleting the whole rule would also work. `npm run check` passes: lint, all 7 tests, and the build.

**Verification**, all by real mouse clicks:
- **Start:** `List` is active (`aria-pressed=true`, background `rgb(47, 111, 173)`), `Preview` is white, and the page says "Showing a list of messages."
- **Click `Preview`:** the click went through. `Preview` became active with the blue background, `List` turned white, and the text changed to "Showing the preview pane." Before the fix, this click was blocked by the `Synced` indicator.
- **Click `List`:** the click went through and everything returned to the starting state.
- **`Synced` indicator:** it looks the same as before. It still has the `is-online` class, background `rgb(183, 228, 199)` and text colour `rgb(12, 74, 45)`.
- **Errors:** the browser console showed no app errors.

**Evidence** is in `/tmp/verify-harbor-desk/evidence/hd-fix-142020/`:
- `display-options/mouse-preview.png` and `mouse-preview.aria.yml` show Preview active after the click.
- `display-options/final.png` and `final.aria.yml` show the page back on List.
- `actions.jsonl` records every command, its exit code and the resulting element state.
- `logs/vite.log` and `logs/chrome.log` are the server and browser logs.

The run has been shut down. The "Gotchas" section of the skill's `features/display-options.md` still describes this blocker as a current bug. I left it alone because you only asked for the fix.
