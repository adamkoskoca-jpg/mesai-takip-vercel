import { planUndo } from "./undo-plan.ts";

Deno.test("restore previous state when unchanged", () => {
  const before = { attended: false }, after = { attended: true };
  const plan = planUndo(before, after, { attended: true });
  if (plan.kind !== "restore" || plan.previous !== before) throw new Error("Expected restore");
});
Deno.test("reject changed record", () => {
  if (planUndo({ attended: false }, { attended: true }, { attended: true, note: "new" }).kind !== "conflict") throw new Error("Expected conflict");
});
Deno.test("handle creation and deletion", () => {
  if (planUndo(null, { id: 1 }, { id: 1 }).kind !== "restore") throw new Error("Expected restore");
  if (planUndo({ id: 1 }, null, null).kind !== "restore") throw new Error("Expected restore");
  if (planUndo({ id: 1 }, null, { id: 1 }).kind !== "conflict") throw new Error("Expected conflict");
});
