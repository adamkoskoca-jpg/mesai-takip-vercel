(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.MesaiScheduleEngine = api;
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";

  const DAY_MS = 24 * 60 * 60 * 1000;
  const HOUR_MS = 60 * 60 * 1000;
  const INTERVAL_MODELS = {
    "12_24": { durationHours: 12, restHours: 24 },
    "12_36": { durationHours: 12, restHours: 36 },
    "24_48": { durationHours: 24, restHours: 48 },
    "24_hour": { durationHours: 24, restHours: 48 }
  };

  function dateParts(value) {
    const match = String(value || "").slice(0, 10).match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!match) return null;
    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    const check = new Date(year, month - 1, day, 12);
    if (check.getFullYear() !== year || check.getMonth() !== month - 1 || check.getDate() !== day) return null;
    return { year, month, day };
  }

  function localDate(value, time) {
    const parts = dateParts(value);
    if (!parts) return null;
    const match = String(time || "00:00").match(/^(\d{1,2}):(\d{2})$/);
    const hour = match ? Number(match[1]) : 0;
    const minute = match ? Number(match[2]) : 0;
    if (hour < 0 || hour > 23 || minute < 0 || minute > 59) return null;
    return new Date(parts.year, parts.month - 1, parts.day, hour, minute, 0, 0);
  }

  function dayNumber(value) {
    const parts = dateParts(value);
    return parts ? Math.floor(Date.UTC(parts.year, parts.month - 1, parts.day) / DAY_MS) : null;
  }

  function formatTime(date) {
    return String(date.getHours()).padStart(2, "0") + ":" + String(date.getMinutes()).padStart(2, "0");
  }

  function formatDate(date) {
    return date.getFullYear() + "-" + String(date.getMonth() + 1).padStart(2, "0") + "-" + String(date.getDate()).padStart(2, "0");
  }

  function readPattern(settings) {
    let pattern = settings.schedulePattern || settings.schedule_pattern || [];
    if (typeof pattern === "string") {
      try { pattern = JSON.parse(pattern); } catch (_) { pattern = []; }
    }
    if (!Array.isArray(pattern)) return [];
    return pattern.map((item) => ({
      type: item && item.type === "night" ? "night" : item && item.type === "off" ? "off" : "day",
      days: Number(item && item.days)
    })).filter((item) => Number.isFinite(item.days) && item.days > 0);
  }

  function firstWorkType(settings) {
    const pattern = readPattern(settings);
    const first = pattern.find((item) => item.type === "day" || item.type === "night");
    if (first) return first.type;
    const anchor = Number(settings.cycleAnchorShift || settings.cycle_anchor_shift || 1);
    return anchor === 2 ? "night" : "day";
  }

  function timeFor(settings, type) {
    return type === "night"
      ? (settings.nightShiftStart || settings.night_shift_start || "20:00")
      : (settings.dayShiftStart || settings.day_shift_start || "08:00");
  }

  function offResult() {
    return { type: "off", startTime: "", endTime: "", crossesMidnight: false, planned: true };
  }

  function resultFor(type, start, durationHours) {
    const end = new Date(start.getTime() + durationHours * HOUR_MS);
    return {
      type,
      startTime: formatTime(start),
      endTime: formatTime(end),
      crossesMidnight: formatDate(end) !== formatDate(start),
      startDate: formatDate(start),
      endDate: formatDate(end),
      durationHours,
      planned: true
    };
  }

  function resolveShiftForDate(settings, dateValue) {
    if (!settings || !dateParts(dateValue)) return null;
    const model = String(settings.scheduleModel || settings.schedule_model || "2day_2night_2off");
    const anchorDate = String(settings.scheduleStartDate || settings.schedule_start_date || settings.cycle_anchor_date || "2026-11-10").slice(0, 10);
    const anchorDay = dayNumber(anchorDate);
    const targetDay = dayNumber(dateValue);
    if (anchorDay === null || targetDay === null) return null;

    const intervalModel = INTERVAL_MODELS[model];
    if (intervalModel) {
      const type = firstWorkType(settings);
      const start = localDate(anchorDate, timeFor(settings, type));
      if (!start) return offResult();
      const intervalMs = (intervalModel.durationHours + intervalModel.restHours) * HOUR_MS;
      const targetStart = localDate(dateValue, "00:00");
      const targetEnd = new Date(targetStart.getTime() + DAY_MS);
      const elapsed = (targetStart.getTime() - start.getTime()) / intervalMs;
      const previousStep = Math.floor(elapsed + 1e-10);
      const previousCandidate = new Date(start.getTime() + previousStep * intervalMs);
      const previousEnd = new Date(previousCandidate.getTime() + intervalModel.durationHours * HOUR_MS);
      if (previousCandidate < targetStart && previousEnd > targetStart) {
        return { ...resultFor(type, previousCandidate, intervalModel.durationHours), continuation: true };
      }
      const step = Math.ceil(elapsed - 1e-10);
      const candidate = new Date(start.getTime() + step * intervalMs);
      if (candidate >= targetStart && candidate < targetEnd) return resultFor(type, candidate, intervalModel.durationHours);
      return offResult();
    }

    if (model === "weekdays" || model === "weekly_fixed") {
      const target = localDate(dateValue, "12:00");
      const weekday = target.getDay() || 7;
      const workdays = settings.scheduleWorkdays || settings.schedule_workdays || [1, 2, 3, 4, 5];
      if (!Array.isArray(workdays) || !workdays.map(Number).includes(weekday)) return offResult();
      const type = firstWorkType(settings);
      const startTime = timeFor(settings, type);
      const endTime = type === "night"
        ? (settings.nightShiftEnd || settings.night_shift_end || "08:00")
        : (settings.dayShiftEnd || settings.day_shift_end || "20:00");
      const start = localDate(dateValue, startTime);
      const startMinutes = Number(startTime.slice(0, 2)) * 60 + Number(startTime.slice(3, 5));
      const endMinutes = Number(endTime.slice(0, 2)) * 60 + Number(endTime.slice(3, 5));
      const duration = endMinutes <= startMinutes ? (endMinutes + 1440 - startMinutes) / 60 : (endMinutes - startMinutes) / 60;
      return resultFor(type, start, duration);
    }

    const pattern = readPattern(settings);
    if (!pattern.length) return offResult();
    const total = pattern.reduce((sum, item) => sum + item.days, 0);
    if (!(total > 0)) return offResult();
    const diff = targetDay - anchorDay;
    let position = ((diff % total) + total) % total;
    let type = "off";
    for (const item of pattern) {
      if (position < item.days) {
        type = item.type;
        break;
      }
      position -= item.days;
    }
    if (type === "off") {
      const previousDate = localDate(dateValue, "12:00");
      previousDate.setDate(previousDate.getDate() - 1);
      const previousDateText = formatDate(previousDate);
      const previousDay = dayNumber(previousDateText);
      let previousPosition = ((previousDay - anchorDay) % total + total) % total;
      let previousType = "off";
      for (const item of pattern) {
        if (previousPosition < item.days) { previousType = item.type; break; }
        previousPosition -= item.days;
      }
      if (previousType !== "off") {
        const previousStartTime = timeFor(settings, previousType);
        const previousEndTime = previousType === "night"
          ? (settings.nightShiftEnd || settings.night_shift_end || "08:00")
          : (settings.dayShiftEnd || settings.day_shift_end || "20:00");
        const previousStart = localDate(previousDateText, previousStartTime);
        const startMinutes = Number(previousStartTime.slice(0, 2)) * 60 + Number(previousStartTime.slice(3, 5));
        const endMinutes = Number(previousEndTime.slice(0, 2)) * 60 + Number(previousEndTime.slice(3, 5));
        const previousDuration = endMinutes <= startMinutes ? (endMinutes + 1440 - startMinutes) / 60 : (endMinutes - startMinutes) / 60;
        const previousShift = resultFor(previousType, previousStart, previousDuration);
        if (previousShift.crossesMidnight && previousShift.endDate === dateValue) return { ...previousShift, continuation: true };
      }
      return offResult();
    }
    const startTime = timeFor(settings, type);
    const endTime = type === "night"
      ? (settings.nightShiftEnd || settings.night_shift_end || "08:00")
      : (settings.dayShiftEnd || settings.day_shift_end || "20:00");
    const start = localDate(dateValue, startTime);
    const startMinutes = Number(startTime.slice(0, 2)) * 60 + Number(startTime.slice(3, 5));
    const endMinutes = Number(endTime.slice(0, 2)) * 60 + Number(endTime.slice(3, 5));
    const duration = endMinutes <= startMinutes ? (endMinutes + 1440 - startMinutes) / 60 : (endMinutes - startMinutes) / 60;
    return resultFor(type, start, duration);
  }

  return { resolveShiftForDate };
});
