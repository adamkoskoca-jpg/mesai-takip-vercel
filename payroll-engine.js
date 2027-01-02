"use strict";

/**
 * Company-configurable monthly payroll estimator.
 * Legal rates, tax brackets, caps and exemptions MUST be supplied from
 * the applicable official year rules; this module intentionally hardcodes none.
 */

function roundMoney(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

function calculateOvertimeGross(grossMonthlySalary, hours, multiplier, divisor = 225) {
  const salary = Math.max(0, Number(grossMonthlySalary) || 0);
  const workedHours = Math.max(0, Number(hours) || 0);
  const rate = Number(multiplier);
  const monthlyDivisor = Number(divisor);
  if (!(monthlyDivisor > 0) || !Number.isFinite(monthlyDivisor)) throw new TypeError("Saatlik ücret böleni geçersiz.");
  if (workedHours > 0 && !(rate > 0 && Number.isFinite(rate))) throw new TypeError("Fazla mesai çarpanı şirket ayarlarında tanımlanmalıdır.");
  return roundMoney((salary / monthlyDivisor) * workedHours * (workedHours > 0 ? rate : 0));
}

function calculateOvertimeTiersGross(grossMonthlySalary, tiers, divisor = 225) {
  if (!Array.isArray(tiers)) throw new TypeError("Mesai oranları listesi geçersiz.");
  return roundMoney(tiers.reduce((sum, tier) => {
    const hours = Math.max(0, Number(tier?.hours) || 0);
    const multiplier = Number(tier?.multiplier);
    if (hours > 0 && !(multiplier > 0 && Number.isFinite(multiplier))) {
      throw new TypeError("Mesai zam oranı geçersiz.");
    }
    return sum + (hours > 0 ? calculateOvertimeGross(grossMonthlySalary, hours, multiplier, divisor) : 0);
  }, 0));
}

function progressiveTax(base, brackets) {
  if (!Array.isArray(brackets) || brackets.length === 0) {
    throw new TypeError("Vergi dilimleri tanımlanmalıdır.");
  }
  const amount = Math.max(0, Number(base) || 0);
  let previousLimit = 0;
  let total = 0;
  for (const bracket of brackets) {
    const upper = bracket.upTo == null ? Infinity : Number(bracket.upTo);
    const rate = Number(bracket.rate);
    if (!(upper > previousLimit) || !(rate >= 0 && rate <= 1)) {
      throw new TypeError("Vergi dilimleri artan sınırlar ve 0-1 arası oranlar içermelidir.");
    }
    total += Math.max(0, Math.min(amount, upper) - previousLimit) * rate;
    previousLimit = upper;
    if (amount <= upper) break;
  }
  if (amount > previousLimit && brackets[brackets.length - 1].upTo != null) {
    throw new TypeError("Vergi dilimleri tüm matrahı kapsamıyor.");
  }
  return roundMoney(total);
}

function calculateMinimumWageTaxExemption(rules, month, employmentStartMonth = 1) {
  const m = Number(month), start = Number(employmentStartMonth);
  if (!Number.isInteger(m) || m < 1 || m > 12 || !Number.isInteger(start) || start < 1 || start > m) {
    throw new TypeError("Vergi yılı ayları geçersiz.");
  }
  const base = Number(rules?.minimumWage?.monthlyIncomeTaxBase);
  if (!(base > 0) || !Array.isArray(rules.incomeTaxBrackets)) {
    throw new TypeError("Asgari ücret istisnası için yıl kuralları eksik.");
  }
  const monthsElapsed = m - start;
  return roundMoney(progressiveTax((monthsElapsed + 1) * base, rules.incomeTaxBrackets) -
    progressiveTax(monthsElapsed * base, rules.incomeTaxBrackets));
}

function calculateMonthlyPayroll(input) {
  if (!input || !input.rules || !input.employee || !input.company) {
    throw new TypeError("rules, employee ve company ayarları gereklidir.");
  }
  const { rules, employee, company } = input;
  const money = (v) => Math.max(0, Number(v) || 0);
  const grossSalary = money(employee.grossMonthlySalary);
  const grossOvertime = input.earnings?.overtimeGross != null
    ? money(input.earnings.overtimeGross)
    : (Array.isArray(input.earnings?.overtimeTiers)
      ? calculateOvertimeTiersGross(grossSalary, input.earnings.overtimeTiers, company.hourlyWageDivisor ?? 225)
      : calculateOvertimeGross(grossSalary, input.earnings?.overtimeHours, company.overtimeMultiplier, company.hourlyWageDivisor ?? 225));
  const grossHoliday = money(input.earnings?.holidayGross);
  const grossBonus = money(input.earnings?.bonusGross);
  const grossOther = money(input.earnings?.otherTaxableGross);
  const mealGross = money(input.earnings?.mealGross);
  const transportGross = money(input.earnings?.transportGross);
  const mealExemptBase = Math.min(mealGross, money(input.exemptions?.mealIncomeTaxExemptBase));
  const mealTaxable = Math.max(0, mealGross - mealExemptBase);
  const transportExemptBase = Math.min(transportGross, money(input.exemptions?.transportIncomeTaxExemptBase));
  const transportTaxable = Math.max(0, transportGross - transportExemptBase);
  const taxableBenefits = (company.mealIncludedInIncomeTax === false ? 0 : mealTaxable) +
    (company.transportIncludedInIncomeTax === false ? 0 : transportTaxable);
  const taxableGross = grossSalary + grossOvertime + grossHoliday + grossBonus + grossOther + taxableBenefits;
  const sgkGross = grossSalary + grossOvertime + grossHoliday + grossBonus + grossOther +
    (company.mealIncludedInSgkBase ? mealGross : 0) +
    (company.transportIncludedInSgkBase ? transportGross : 0);
  const grossTotal = grossSalary + grossOvertime + grossHoliday + grossBonus + grossOther + mealGross + transportGross;

  const sgkRate = Number(rules.employeeSgkRate);
  const unemploymentRate = Number(rules.employeeUnemploymentRate);
  const stampRate = Number(rules.stampTaxRate);
  if (![sgkRate, unemploymentRate, stampRate].every(v => Number.isFinite(v) && v >= 0 && v <= 1)) {
    throw new TypeError("Yasal kesinti oranları yıl bazlı kurallarda tanımlanmalıdır.");
  }

  const sgkCap = rules.monthlySgkBaseCap == null ? Infinity : money(rules.monthlySgkBaseCap);
  const sgkBase = Math.min(sgkGross, sgkCap);
  const sgk = roundMoney(sgkBase * sgkRate);
  const unemployment = roundMoney(sgkBase * unemploymentRate);

  const taxableBaseBeforePersonalRelief = Math.max(0, taxableGross - sgk - unemployment);
  const disabilityRelief = employee.disabilityReliefMonthly > 0
    ? money(employee.disabilityReliefMonthly) : 0;
  const otherTaxBaseRelief = money(employee.otherMonthlyTaxBaseRelief);
  const currentTaxBase = Math.max(0,
    taxableBaseBeforePersonalRelief - disabilityRelief - otherTaxBaseRelief);

  const previousCumulativeBase = money(employee.previousCumulativeTaxBase);
  const taxBeforeCurrentMonth = progressiveTax(previousCumulativeBase, rules.incomeTaxBrackets);
  const taxAfterCurrentMonth = progressiveTax(previousCumulativeBase + currentTaxBase, rules.incomeTaxBrackets);
  const grossIncomeTax = roundMoney(Math.max(0, taxAfterCurrentMonth - taxBeforeCurrentMonth));

  const calculatedMinimumWageExemption = input.exemptions?.incomeTaxExemption != null
    ? money(input.exemptions.incomeTaxExemption)
    : (input.period?.month ? calculateMinimumWageTaxExemption(rules, input.period.month, input.period.employmentStartMonth ?? 1) : 0);
  const minimumWageTaxExemption = Math.min(grossIncomeTax, calculatedMinimumWageExemption);
  const incomeTax = roundMoney(Math.max(0, grossIncomeTax - minimumWageTaxExemption));

  const stampTaxGross = grossSalary + grossOvertime + grossHoliday + grossBonus + grossOther +
    (company.mealIncludedInStampBase ? mealGross : 0) +
    (company.transportIncludedInStampBase ? transportGross : 0);
  const statutoryStampExemption = input.exemptions?.stampTaxExemptionBase != null
    ? money(input.exemptions.stampTaxExemptionBase)
    : money(rules.minimumWage?.monthlyStampTaxExemptionBase);
  const stampExemption = Math.min(stampTaxGross, statutoryStampExemption);
  const stampTax = roundMoney(Math.max(0, stampTaxGross - stampExemption) * stampRate);

  const deductions = roundMoney(sgk + unemployment + incomeTax + stampTax +
    money(input.deductions?.otherDeductions));
  const netPay = roundMoney(grossTotal - deductions);

  return {
    currency: "TRY",
    gross: roundMoney(grossTotal),
    taxableGross: roundMoney(taxableGross),
    sgkBase: roundMoney(sgkBase),
    sgkGrossBeforeCap: roundMoney(sgkGross),
    stampTaxBase: roundMoney(stampTaxGross),
    taxBaseBeforeReliefs: roundMoney(taxableBaseBeforePersonalRelief),
    disabilityRelief: roundMoney(disabilityRelief),
    otherTaxBaseRelief: roundMoney(otherTaxBaseRelief),
    currentCumulativeTaxBase: roundMoney(previousCumulativeBase + currentTaxBase),
    incomeTax: roundMoney(incomeTax),
    incomeTaxBeforeExemption: grossIncomeTax,
    incomeTaxExemption: roundMoney(minimumWageTaxExemption),
    stampTax: roundMoney(stampTax),
    sgk: roundMoney(sgk),
    unemployment: roundMoney(unemployment),
    mealIncomeTaxExemptBase: roundMoney(mealExemptBase),
    mealTaxableBase: roundMoney(mealTaxable),
    transportIncomeTaxExemptBase: roundMoney(transportExemptBase),
    transportTaxableBase: roundMoney(transportTaxable),
    otherDeductions: roundMoney(money(input.deductions?.otherDeductions)),
    totalDeductions: deductions,
    netPay
  };
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { progressiveTax, calculateMonthlyPayroll, calculateOvertimeGross, calculateOvertimeTiersGross, calculateMinimumWageTaxExemption, roundMoney };
}
if (typeof window !== "undefined") {
  window.MesaiPayrollEngine = { progressiveTax, calculateMonthlyPayroll, calculateOvertimeGross, calculateOvertimeTiersGross, calculateMinimumWageTaxExemption, roundMoney };
}
