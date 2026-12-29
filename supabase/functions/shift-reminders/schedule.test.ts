import { scheduledShiftType } from "./schedule.ts";

Deno.test("2 day, 2 night, 2 off cycle matches the configured anchor", () => {
  const settings = { cycle_anchor_date: "2026-11-10" };
  if (scheduledShiftType("2026-11-10", settings) !== "day") throw new Error("Anchor date should be a day shift");
  if (scheduledShiftType("2026-11-11", settings) !== "night") throw new Error("Second cycle day should be a night shift");
  if (scheduledShiftType("2026-11-13", settings) !== "off") throw new Error("Fifth cycle day should be off");
});

Deno.test("Cycle anchor shift setting controls the anchor position", () => {
  const settings = { cycle_anchor_date: "2026-11-10", cycle_anchor_shift: 0 };
  if (scheduledShiftType("2026-11-10", settings) !== "day") throw new Error("Zero anchor offset should start at the first pattern day");
  if (scheduledShiftType("2026-11-11", settings) !== "day") throw new Error("Second day should remain in the day segment");
  if (scheduledShiftType("2026-11-12", settings) !== "night") throw new Error("Night segment should follow the configured day segment");
});

Deno.test("Weekday schedule respects configured workdays", () => {
  const settings = { schedule_model: "weekdays", schedule_workdays: [1, 3, 5] };
  if (scheduledShiftType("2026-12-23", settings) !== "day") throw new Error("Configured Wednesday should be a workday");
  if (scheduledShiftType("2026-12-24", settings) !== "off") throw new Error("Thursday should be off");
});

Deno.test("Custom cycle pattern supports night shifts", () => {
  const settings = {
    schedule_start_date: "2026-12-22",
    schedule_pattern: [{ type: "night", days: 3 }, { type: "off", days: 2 }],
  };
  if (scheduledShiftType("2026-12-22", settings) !== "night") throw new Error("Cycle start should be night");
  if (scheduledShiftType("2026-12-23", settings) !== "night") throw new Error("Second cycle day should remain night");
  if (scheduledShiftType("2026-12-24", settings) !== "night") throw new Error("Third configured night day should remain night");
  if (scheduledShiftType("2026-12-25", settings) !== "off") throw new Error("Off segment should follow all three night shifts");
});
