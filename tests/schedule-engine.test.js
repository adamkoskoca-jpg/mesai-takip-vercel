const assert = require("node:assert/strict");
const { resolveShiftForDate } = require("../schedule-engine.js");

function settings(scheduleModel, schedulePattern, extra = {}) {
  return {
    scheduleModel,
    schedulePattern,
    scheduleStartDate: "2026-11-10",
    scheduleWorkdays: [1, 2, 3, 4, 5],
    dayShiftStart: "08:00",
    dayShiftEnd: "20:00",
    nightShiftStart: "20:00",
    nightShiftEnd: "08:00",
    ...extra
  };
}

function typeFor(config, date) {
  return resolveShiftForDate(config, date)?.type || "off";
}

const rotating = settings("2day_2night_2off", [
  { type: "day", days: 2 },
  { type: "night", days: 2 },
  { type: "off", days: 2 }
]);
assert.equal(typeFor(rotating, "2026-11-10"), "day");
assert.equal(typeFor(rotating, "2026-11-11"), "day");
assert.equal(typeFor(rotating, "2026-11-12"), "night");
assert.equal(typeFor(rotating, "2026-11-13"), "night");
assert.equal(typeFor(rotating, "2026-11-14"), "night");
assert.equal(resolveShiftForDate(rotating, "2026-11-14").continuation, true);

const referenceCycle = settings("2day_2night_2off", [
  { type: "day", days: 1 },
  { type: "night", days: 2 },
  { type: "off", days: 2 },
  { type: "day", days: 1 }
]);
assert.equal(typeFor(referenceCycle, "2026-11-10"), "day");
assert.equal(typeFor(referenceCycle, "2026-11-11"), "night");
assert.equal(typeFor(referenceCycle, "2026-11-12"), "night");
assert.equal(typeFor(referenceCycle, "2026-11-13"), "night");
assert.equal(resolveShiftForDate(referenceCycle, "2026-11-13").continuation, true);
assert.equal(typeFor(referenceCycle, "2026-11-15"), "day");

const twoDayTwoOff = settings("2day_2off", [
  { type: "day", days: 2 },
  { type: "off", days: 2 }
]);
assert.equal(typeFor(twoDayTwoOff, "2026-11-10"), "day");
assert.equal(typeFor(twoDayTwoOff, "2026-11-11"), "day");
assert.equal(typeFor(twoDayTwoOff, "2026-11-12"), "off");
assert.equal(typeFor(twoDayTwoOff, "2026-11-14"), "day");

const oneDayOneNightTwoOff = settings("1day_1night_2off", [
  { type: "day", days: 1 },
  { type: "night", days: 1 },
  { type: "off", days: 2 }
]);
assert.equal(typeFor(oneDayOneNightTwoOff, "2026-11-10"), "day");
assert.equal(typeFor(oneDayOneNightTwoOff, "2026-11-11"), "night");
assert.equal(typeFor(oneDayOneNightTwoOff, "2026-11-12"), "night");
assert.equal(resolveShiftForDate(oneDayOneNightTwoOff, "2026-11-12").continuation, true);
assert.equal(typeFor(oneDayOneNightTwoOff, "2026-11-13"), "off");
assert.equal(typeFor(oneDayOneNightTwoOff, "2026-11-14"), "day");

const twoDayTwoNightOneOff = settings("2day_2night_1off", [
  { type: "day", days: 2 },
  { type: "night", days: 2 },
  { type: "off", days: 1 }
]);
assert.equal(typeFor(twoDayTwoNightOneOff, "2026-11-10"), "day");
assert.equal(typeFor(twoDayTwoNightOneOff, "2026-11-11"), "day");
assert.equal(typeFor(twoDayTwoNightOneOff, "2026-11-12"), "night");
assert.equal(typeFor(twoDayTwoNightOneOff, "2026-11-13"), "night");
assert.equal(typeFor(twoDayTwoNightOneOff, "2026-11-14"), "night");
assert.equal(resolveShiftForDate(twoDayTwoNightOneOff, "2026-11-14").continuation, true);
assert.equal(typeFor(twoDayTwoNightOneOff, "2026-11-15"), "day");

const fiveTwo = settings("5_2", [{ type: "day", days: 5 }, { type: "off", days: 2 }], {
  scheduleStartDate: "2026-11-02"
});
assert.equal(typeFor(fiveTwo, "2026-11-06"), "day");
assert.equal(typeFor(fiveTwo, "2026-11-07"), "off");
assert.equal(typeFor(fiveTwo, "2026-11-09"), "day");

const sixOne = settings("6_1", [{ type: "day", days: 6 }, { type: "off", days: 1 }], {
  scheduleStartDate: "2026-11-02"
});
assert.equal(typeFor(sixOne, "2026-11-07"), "day");
assert.equal(typeFor(sixOne, "2026-11-08"), "off");
assert.equal(typeFor(sixOne, "2026-11-09"), "day");

const fourTwo = settings("4_2", [{ type: "day", days: 4 }, { type: "off", days: 2 }], {
  scheduleStartDate: "2026-11-02"
});
assert.equal(typeFor(fourTwo, "2026-11-05"), "day");
assert.equal(typeFor(fourTwo, "2026-11-06"), "off");
assert.equal(typeFor(fourTwo, "2026-11-08"), "day");
assert.equal(typeFor(fourTwo, "2026-11-09"), "day");

const oneTwo = settings("1_2", [{ type: "day", days: 1 }, { type: "off", days: 2 }], {
  scheduleStartDate: "2026-11-02"
});
assert.equal(typeFor(oneTwo, "2026-11-02"), "day");
assert.equal(typeFor(oneTwo, "2026-11-03"), "off");
assert.equal(typeFor(oneTwo, "2026-11-05"), "day");

const oneThree = settings("1_3", [{ type: "day", days: 1 }, { type: "off", days: 3 }], {
  scheduleStartDate: "2026-11-02"
});
assert.equal(typeFor(oneThree, "2026-11-04"), "off");
assert.equal(typeFor(oneThree, "2026-11-06"), "day");

const weekly = settings("weekdays", [{ type: "night", days: 1 }], {
  scheduleStartDate: "2026-11-02",
  scheduleWorkdays: [1, 2, 3, 4, 5]
});
assert.equal(typeFor(weekly, "2026-11-02"), "night");
assert.equal(typeFor(weekly, "2026-11-08"), "off");

const twelveTwentyFour = settings("12_24", [{ type: "day", days: 1 }, { type: "off", days: 1 }]);
assert.equal(resolveShiftForDate(twelveTwentyFour, "2026-11-10").startTime, "08:00");
assert.equal(resolveShiftForDate(twelveTwentyFour, "2026-11-11").startTime, "20:00");
assert.equal(typeFor(twelveTwentyFour, "2026-11-12"), "day");
assert.equal(resolveShiftForDate(twelveTwentyFour, "2026-11-12").continuation, true);
assert.equal(resolveShiftForDate(twelveTwentyFour, "2026-11-13").startTime, "08:00");

const twelveThirtySix = settings("12_36", [{ type: "day", days: 1 }, { type: "off", days: 1 }]);
assert.equal(typeFor(twelveThirtySix, "2026-11-11"), "off");
assert.equal(resolveShiftForDate(twelveThirtySix, "2026-11-12").startTime, "08:00");

const twentyFourFortyEight = settings("24_48", [{ type: "day", days: 1 }, { type: "off", days: 2 }]);
const longShift = resolveShiftForDate(twentyFourFortyEight, "2026-11-10");
assert.equal(longShift.type, "day");
assert.equal(longShift.endTime, "08:00");
assert.equal(longShift.crossesMidnight, true);
assert.equal(resolveShiftForDate(twentyFourFortyEight, "2026-11-11").continuation, true);
assert.equal(typeFor(twentyFourFortyEight, "2026-11-12"), "off");
assert.equal(typeFor(twentyFourFortyEight, "2026-11-13"), "day");

const night24 = settings("24_hour", [{ type: "night", days: 1 }, { type: "off", days: 2 }], {
  nightShiftStart: "20:00",
  nightShiftEnd: "08:00"
});
const nightShift = resolveShiftForDate(night24, "2026-11-10");
assert.equal(nightShift.type, "night");
assert.equal(nightShift.startTime, "20:00");
assert.equal(nightShift.endTime, "20:00");
assert.equal(nightShift.crossesMidnight, true);

assert.equal(resolveShiftForDate(rotating, "not-a-date"), null);
console.log("schedule-engine: all assertions passed");
