export const SHIFT_TYPES = ['Gündüz', 'Gece', 'İzin'] as const
export type ShiftType = (typeof SHIFT_TYPES)[number]

export const PAYROLL_DEFAULTS = {
  monthlyTargetHours: 180,
  defaultWorkHours: 11,
  periodStartDay: 10,
} as const

export type PayrollPeriod = {
  startDate: string
  endDate: string
}

export function calculatePayrollPeriod(anchor: Date, startDay = PAYROLL_DEFAULTS.periodStartDay): PayrollPeriod {
  const year = anchor.getFullYear()
  const month = anchor.getMonth()
  const start = anchor.getDate() >= startDay
    ? new Date(year, month, startDay)
    : new Date(year, month - 1, startDay)
  const end = new Date(start.getFullYear(), start.getMonth() + 1, startDay - 1)
  const iso = (date: Date) => {
    const y = date.getFullYear()
    const m = String(date.getMonth() + 1).padStart(2, '0')
    const d = String(date.getDate()).padStart(2, '0')
    return y + '-' + m + '-' + d
  }
  return { startDate: iso(start), endDate: iso(end) }
}
