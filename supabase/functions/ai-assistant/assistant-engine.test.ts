import { buildDeterministicReply } from "./assistant-engine.ts";

const baseContext = {
  today_istanbul: "2026-12-22",
  user_settings: { default_work_hours: 11, payroll_start_day: 10 },
  work_rule_profile: {},
  shift_records: [],
  leave_records: [],
  income_expense_records: [],
  payroll_period_preference: null,
  proactive_audit: {
    weekly_work_review: [],
    attendance_needs_confirmation: [],
    daily_over_11_hours: [],
    attended_during_recorded_leave: [],
    employer_monthly_target_hours: 180,
    averaging_enabled: false,
    data_limitations: []
  }
};

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

Deno.test("Turkish legal question routes to overtime guidance", () => {
  const result = buildDeterministicReply("Fazla mesai hakkım nedir?", baseContext);
  assert(result.answer.includes("45 saati"), "45-hour rule should be explained");
  assert(result.answer.includes("1,5 kat"), "overtime premium should be explained");
  assert(result.action === null, "information request must not create an action");
});

Deno.test("audit intent returns record-based audit and limitations", () => {
  const context = {
    ...baseContext,
    proactive_audit: {
      ...baseContext.proactive_audit,
      attendance_needs_confirmation: [{ date: "2026-12-20", shift: "day" }]
    }
  };
  const result = buildDeterministicReply("Mesai kayıtlarımı denetle", context);
  assert(result.answer.includes("2026-12-20"), "unconfirmed date should be listed");
  assert(result.answer.includes("devamsızlık sayılmaz"), "unconfirmed attendance must not be called absence");
});

Deno.test("leave creation requires explicit leave type and creates pending action", () => {
  const result = buildDeterministicReply("25.12.2026 yıllık izin ekle", baseContext);
  assert(result.action?.type === "leave_create", "leave action should be prepared");
  assert(result.action.payload.start_date === "2026-12-25", "date should be normalized");
  assert(result.action.payload.leave_type === "annual", "annual leave type should be preserved");
});

Deno.test("expense parser does not mistake date digits for amount", () => {
  const result = buildDeterministicReply("25.12.2026 tarihinde 1.500 TL gider ekle", baseContext);
  assert(result.action?.type === "income_expense_create", "expense action should be prepared");
  assert(result.action.payload.amount === 1500, "amount should be parsed as 1500");
  assert(result.action.payload.period_start === "2026-12-10", "payroll period should use user's configured start day");
});

Deno.test("invalid calendar date is rejected", () => {
  const result = buildDeterministicReply("31.02.2026 yıllık izin ekle", baseContext);
  assert(result.action === null, "invalid date must not create an action");
  assert(result.answer.includes("başlangıç tarihini"), "assistant should request a valid date");
});

Deno.test("shift creation respects configured user hours", () => {
  const result = buildDeterministicReply("25.12.2026 gündüz vardiyası ekle", baseContext);
  assert(result.action?.type === "shift_upsert", "shift action should be prepared");
  assert(result.action.payload.work_duration_hours === 11, "configured work duration should be used");
});

Deno.test("assistant resolves a date supplied as a follow-up", () => {
  const history = [
    { role: "user", content: "Yıllık izin ekle" },
    { role: "assistant", content: "İzin taslağı hazırlayabilmem için başlangıç tarihini yazın." },
    { role: "user", content: "25.12.2026" }
  ];
  const result = buildDeterministicReply("25.12.2026", baseContext, history);
  assert(result.action?.type === "leave_create", "follow-up date should complete the pending leave request");
  assert(result.action.payload.start_date === "2026-12-25", "follow-up date should be normalized");
});

Deno.test("work summary is scoped to the selected payroll period", () => {
  const context = {
    ...baseContext,
    payroll_period_preference: { start_date: "2026-12-10", end_date: "2027-01-09" },
    shift_records: [
      { work_date: "2026-12-15", attended: true, work_duration_hours: 11 },
      { work_date: "2026-11-15", attended: true, work_duration_hours: 11 }
    ]
  };
  const result = buildDeterministicReply("Toplam kaç saat çalıştım?", context);
  assert(result.answer.includes("2026-12-10 – 2027-01-09"), "selected payroll period should be shown");
  assert(result.answer.includes("11 saat"), "only the selected period should be counted");
});
