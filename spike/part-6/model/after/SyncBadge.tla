---- MODULE SyncBadge ----
\* SyncIndicator.tsx: syncNow() sets "syncing" and starts a sync; a sync's
\* reply sets "synced" or "failed" only if no later click started another sync.
EXTENDS Naturals

CONSTANT MaxClicks

VARIABLES clicks,   \* how many times you pressed Sync now (sync i is the i-th press)
          pending,  \* syncs still in flight
          outcome,  \* outcome[i] in {"none", "ok", "fail"}
          status    \* the badge: "idle", "syncing", "synced", "failed"

vars == <<clicks, pending, outcome, status>>
Syncs == 1..MaxClicks

Init ==
  /\ clicks = 0
  /\ pending = {}
  /\ outcome = [i \in Syncs |-> "none"]
  /\ status = "idle"

YouPressSyncNow ==
  /\ clicks < MaxClicks
  /\ clicks' = clicks + 1
  /\ pending' = pending \cup {clicks + 1}
  /\ status' = "syncing"
  /\ UNCHANGED outcome

SyncSucceeds ==
  \E i \in pending:
    /\ pending' = pending \ {i}
    /\ outcome' = [outcome EXCEPT ![i] = "ok"]
    /\ status' = IF i = clicks THEN "synced" ELSE status
    /\ UNCHANGED clicks

SyncFails ==
  \E i \in pending:
    /\ pending' = pending \ {i}
    /\ outcome' = [outcome EXCEPT ![i] = "fail"]
    /\ status' = IF i = clicks THEN "failed" ELSE status
    /\ UNCHANGED clicks

Done == clicks = MaxClicks /\ pending = {} /\ UNCHANGED vars

Next == YouPressSyncNow \/ SyncSucceeds \/ SyncFails \/ Done

Spec == Init /\ [][Next]_vars

\* The badge always shows the result of the most recent sync you started.
BadgeShowsLatestSync ==
  status = IF clicks = 0 THEN "idle"
           ELSE IF clicks \in pending THEN "syncing"
           ELSE IF outcome[clicks] = "ok" THEN "synced"
           ELSE "failed"
====
