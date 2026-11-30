I'll add a test to `src/SyncIndicator.test.tsx` that walks the report's bug path: press, press, then the earlier sync succeeds. It checks the rule after each step. A transport the test controls by hand settles each sync exactly when the path says, so the test doesn't rely on timing.The second edit missed because the anchor text appears twice. I'll append after the last test instead.The test fails at step 3, as the model predicted: the badge says "Synced" while your latest sync is still running. Next I'll run the full `npm run check`, expecting this test to be its only failure.I've left the new test as it is, still failing. You asked for a replay of the bug, not a fix, so I didn't change `SyncIndicator.tsx`. Until the bug is fixed, `npm run check` fails on this one test. Lint and build pass.

The test is the last one in `src/SyncIndicator.test.tsx`. Run it with:

```sh
npx vitest run src/SyncIndicator.test.tsx
```

I can do any of these:
- **Fix the bug:** have `syncNow` ignore results from any sync except the latest press. The test then passes as written.
- **Get CI passing now:** mark the test `test.fails` until the fix lands.
- **Drop it:** remove the test.