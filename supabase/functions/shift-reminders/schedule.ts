export function scheduledShiftType(dateString: string, settings: any): "day" | "night" | "off" {
  const date = new Date(dateString + "T12:00:00Z");
  if (settings?.schedule_model === "weekdays") {
    const weekday = date.getUTCDay() || 7;
    return (settings.schedule_workdays || [1, 2, 3, 4, 5]).includes(weekday) ? "day" : "off";
  }
  const anchor = String(settings?.schedule_start_date || settings?.cycle_anchor_date || "2026-11-10").slice(0, 10);
  const diff = Math.round((date.getTime() - new Date(anchor + "T12:00:00Z").getTime()) / 86400000);
  const pattern = Array.isArray(settings?.schedule_pattern) && settings.schedule_pattern.length
    ? settings.schedule_pattern
    : [{ type: "day", days: 2 }, { type: "night", days: 2 }, { type: "off", days: 2 }];
  const total = pattern.reduce((sum: number, item: any) => sum + Math.max(0, Number(item.days) || 0), 0) || 6;
  // schedule_start_date marks the first day of the configured pattern.
  // cycle_anchor_date preserves the legacy Mesai Takip anchor, where the
  // anchor date is the second day of the 2-day day-shift block.
  const anchorShift = Math.min(
    Math.max(0, Number(settings?.cycle_anchor_shift ?? 1) || 0),
    total - 1,
  );
  const offset = settings?.schedule_start_date ? diff : diff + anchorShift;
  let position = ((offset % total) + total) % total;
  for (const item of pattern) {
    const days = Math.max(0, Number(item.days) || 0);
    if (position < days) {
      return item.type === "night" ? "night" : item.type === "off" ? "off" : "day";
    }
    position -= days;
  }
  return "off";
}
