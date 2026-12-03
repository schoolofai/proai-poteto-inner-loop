const BADGE = {
  idle: "Not synced yet",
  syncing: "Syncing…",
  synced: "Synced",
  failed: "Sync failed",
};

const pendingList = (v) => (Array.isArray(v.pending) ? v.pending : []);

const latest = (v) => {
  if (v.clicks === 0) return "none";
  if (pendingList(v).includes(v.clicks)) return "running";
  return v.outcome[v.clicks];
};

const LATEST_WORDS = {
  running: "your latest sync is still running",
  ok: "your latest sync succeeded",
  fail: "your latest sync failed",
};

const RIGHT_BADGE = { none: "idle", running: "syncing", ok: "synced", fail: "failed" };

export const title = "Sync now button and sync badge";

export const state = (v) => {
  const parts = [`Badge says ${BADGE[v.status]}`];
  const l = latest(v);
  if (RIGHT_BADGE[l] !== v.status) parts.push(`but ${LATEST_WORDS[l]}`);
  if (pendingList(v).some((i) => i < v.clicks)) parts.push("an earlier sync is still running");
  return parts.join(", ");
};

export const step = (action, from, to) => {
  if (action === "YouPressSyncNow") return "you press Sync now";
  if (action === "Done") return null;
  const done = pendingList(from).find((i) => !pendingList(to).includes(i));
  const which = done === from.clicks ? "your latest sync" : "an earlier sync";
  return `${which} ${action === "SyncSucceeds" ? "succeeds" : "fails"}`;
};

export const group = (v) => v.status;
export const colors = { idle: "tan", syncing: "blue", synced: "teal", failed: "orange" };
