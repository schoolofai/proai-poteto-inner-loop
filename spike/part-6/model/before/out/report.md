# SyncBadge

TLC reached 17 states and 28 steps. The chart draws 11 states and 18 arrows.
The view hides 6 steps, so the chart does not draw them.

## BadgeShowsLatestSync breaks
The shortest path has 3 steps:
0. Badge says Not synced yet
1. you press Sync now: Badge says Syncing…
2. you press Sync now: Badge says Syncing…, an earlier sync is still running
3. an earlier sync succeeds: Badge says Synced, but your latest sync is still running

## Rules that hold
NoDeadlock
