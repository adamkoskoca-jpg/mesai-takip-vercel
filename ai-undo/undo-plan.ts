// Planning only. No database writes. A caller must apply the plan atomically
// against the expected current state; never use a separate read and write.
export type Snapshot = Record<string, unknown> | null;
export type UndoPlan =
  | { kind: "conflict" }
  | { kind: "restore"; expected: Snapshot; previous: Snapshot };

function equal(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (a === null || b === null || typeof a !== "object" || typeof b !== "object") return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  const x = a as Record<string, unknown>, y = b as Record<string, unknown>;
  const keys = Object.keys(x);
  return keys.length === Object.keys(y).length &&
    keys.every(k => Object.prototype.hasOwnProperty.call(y, k) && equal(x[k], y[k]));
}

export function planUndo(before: Snapshot, after: Snapshot, current: Snapshot): UndoPlan {
  if (!equal(after, current)) return { kind: "conflict" };
  return { kind: "restore", expected: after, previous: before };
}
