const assert = require("node:assert/strict");
const { progressiveTax, calculateMonthlyPayroll, calculateOvertimeGross, calculateOvertimeTiersGross, calculateMinimumWageTaxExemption } = require("../payroll-engine.js");
const legal2027 = require("../payroll-tax-rules-2027.json");

const bands = [
  { upTo: 100000, rate: 0.10 },
  { upTo: 200000, rate: 0.20 },
  { upTo: null, rate: 0.30 }
];
assert.equal(progressiveTax(50000, bands), 5000);
assert.equal(progressiveTax(150000, bands), 20000);
assert.equal(progressiveTax(250000, bands), 45000);
assert.equal(calculateOvertimeGross(72821, 40, 1.5), 19418.93);
assert.equal(calculateOvertimeGross(72821, 40, 1.5, 225), 19418.93);
assert.equal(calculateOvertimeTiersGross(72821, [
  { hours: 20, multiplier: 1.5 }, { hours: 5, multiplier: 2 }, { hours: 2, multiplier: 2.5 }
]), 14564.2);

// Mixed premium-tier calculations are covered above.\n// Historical Datassist regression sample: 72,821 TL gross salary, 40 hours at 1.5x.
const datassistOvertime = calculateMonthlyPayroll({
  rules: { employeeSgkRate: 0.14, employeeUnemploymentRate: 0.01, stampTaxRate: 0.00759, incomeTaxBrackets: [{ upTo: null, rate: 0.27 }] },
  employee: { grossMonthlySalary: 0, previousCumulativeTaxBase: 0 },
  company: { overtimeMultiplier: 1.5, hourlyWageDivisor: 225 },
  earnings: { overtimeGross: 19418.93 },
  exemptions: { incomeTaxExemption: 0, stampTaxExemptionBase: 0 }
});
assert.equal(datassistOvertime.sgk, 2718.65);
assert.equal(datassistOvertime.unemployment, 194.19);
assert.equal(datassistOvertime.incomeTax, 4456.64);
assert.equal(datassistOvertime.stampTax, 147.39);
assert.equal(datassistOvertime.netPay, 11902.06);

const rules = {
  employeeSgkRate: 0.14,
  employeeUnemploymentRate: 0.01,
  stampTaxRate: 0.00759,
  monthlySgkBaseCap: 300000,
  incomeTaxBrackets: bands
};
const baseInput = {
  rules,
  employee: {
    grossMonthlySalary: 50000,
    previousCumulativeTaxBase: 0,
    disabilityReliefMonthly: 0
  },
  company: { overtimeMultiplier: 1.5 },
  earnings: { overtimeGross: 0, holidayGross: 0, bonusGross: 0, mealGross: 0 },
  exemptions: { incomeTaxExemption: 0, stampTaxExemptionBase: 0 }
};
const standard = calculateMonthlyPayroll(baseInput);
assert.equal(standard.sgk, 7000);
assert.equal(standard.unemployment, 500);
assert.equal(standard.currentCumulativeTaxBase, 42500);
assert.equal(standard.incomeTax, 4250);
assert.equal(standard.netPay, 37870.5);

const overtimeExample = calculateMonthlyPayroll({
  ...baseInput,
  employee: { ...baseInput.employee, grossMonthlySalary: 72821 },
  company: { overtimeMultiplier: 1.5, hourlyWageDivisor: 225 },
  earnings: { overtimeTiers: [{ hours: 40, multiplier: 1.5 }] }
});
assert.equal(overtimeExample.taxableGross, 92239.93);

const disabled = calculateMonthlyPayroll({
  ...baseInput,
  employee: { ...baseInput.employee, disabilityReliefMonthly: 10000 }
});
assert.equal(disabled.currentCumulativeTaxBase, 32500);
assert.ok(disabled.incomeTax < standard.incomeTax);

const nextMonth = calculateMonthlyPayroll({
  ...baseInput,
  employee: { ...baseInput.employee, previousCumulativeTaxBase: 90000 }
});
assert.equal(nextMonth.currentCumulativeTaxBase, 132500);
assert.equal(nextMonth.incomeTax, 7500);

assert.equal(progressiveTax(1500000, legal2027.incomeTaxBrackets.wage), 358000);
assert.equal(progressiveTax(1500000, legal2027.incomeTaxBrackets.other), 376400);
assert.equal(legal2027.exemptions.dailyMealIncomeTaxBase, 380);
assert.equal(legal2027.exemptions.dailyTransportIncomeTaxBase, 200);
assert.equal(calculateMinimumWageTaxExemption({ ...legal2027, incomeTaxBrackets: legal2027.incomeTaxBrackets.wage }, 1), 5478.17);
assert.equal(calculateMinimumWageTaxExemption({ ...legal2027, incomeTaxBrackets: legal2027.incomeTaxBrackets.wage }, 7), 6260.55);
assert.equal(calculateMinimumWageTaxExemption({ ...legal2027, incomeTaxBrackets: legal2027.incomeTaxBrackets.wage }, 8), 7304.22);
assert.equal(legal2027.minimumWage.grossMonthly, 42966);

const mealResult = calculateMonthlyPayroll({
  ...baseInput,
  company: { mealIncludedInIncomeTax: true, mealIncludedInSgkBase: false },
  earnings: { ...baseInput.earnings, mealGross: 1000 },
  exemptions: { ...baseInput.exemptions, mealIncomeTaxExemptBase: 380 }
});
assert.equal(mealResult.mealTaxableBase, 620);
assert.equal(mealResult.taxableGross, 50620);
assert.equal(mealResult.sgkGrossBeforeCap, 50000);

assert.throws(() => calculateMonthlyPayroll({
  ...baseInput, rules: { ...rules, incomeTaxBrackets: [] }
}));
console.log("payroll-engine: all assertions passed");
