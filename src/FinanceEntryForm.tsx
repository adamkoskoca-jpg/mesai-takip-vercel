import { useState, type FormEvent } from 'react'
import { neon } from './neon'
import { calculatePayrollPeriod } from './domain'

const today = () => {
  const d = new Date()
  return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-')
}
const initialPeriod = calculatePayrollPeriod(new Date())

export function FinanceEntryForm({ onSaved }: { onSaved: () => void }) {
  const [type, setType] = useState<'income' | 'expense'>('expense')
  const [date, setDate] = useState(today)
  const [category, setCategory] = useState('Diğer')
  const [description, setDescription] = useState('')
  const [amount, setAmount] = useState('')
  const [periodStart, setPeriodStart] = useState(initialPeriod.startDate)
  const [periodEnd, setPeriodEnd] = useState(initialPeriod.endDate)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (!neon) return
    if (Number(amount) <= 0 || !Number.isFinite(Number(amount))) {
      setError('Geçerli ve sıfırdan büyük bir tutar gir.')
      return
    }
    if (periodStart > periodEnd) {
      setError('Maaş dönemi başlangıcı bitiş tarihinden sonra olamaz.')
      return
    }
    setSaving(true); setError('')
    try {
      const result = await neon.from('income_expense_entries').insert({
        entry_type: type,
        entry_date: date,
        category,
        description: description.trim() || null,
        amount: Number(amount),
        period_start: periodStart,
        period_end: periodEnd,
      })
      if (result.error) throw result.error
      setAmount(''); setDescription('')
      onSaved()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Kayıt eklenemedi.')
    } finally {
      setSaving(false)
    }
  }

  return <form className="panel finance-form" onSubmit={submit}>
    <div className="section-head"><h2>Yeni gelir / gider ekle</h2><span className="muted">Maaş dönemi seçilebilir</span></div>
    <div className="form-grid">
      <label>İşlem türü<select value={type} onChange={e => setType(e.target.value as 'income' | 'expense')}><option value="income">Gelir</option><option value="expense">Gider</option></select></label>
      <label>Tarih<input type="date" value={date} onChange={e => setDate(e.target.value)} required /></label>
      <label>Kategori<input value={category} onChange={e => setCategory(e.target.value)} required /></label>
      <label>Tutar (TL)<input type="number" inputMode="decimal" min="0.01" step="0.01" value={amount} onChange={e => setAmount(e.target.value)} placeholder="0,00" required /></label>
      <label className="wide">Açıklama<input value={description} onChange={e => setDescription(e.target.value)} placeholder="İsteğe bağlı" /></label>
      <label>Maaş dönemi başlangıcı<input type="date" value={periodStart} onChange={e => setPeriodStart(e.target.value)} required /></label>
      <label>Maaş dönemi bitişi<input type="date" value={periodEnd} onChange={e => setPeriodEnd(e.target.value)} required /></label>
    </div>
    {error && <p className="error">{error}</p>}
    <button disabled={saving}>{saving ? 'Kaydediliyor…' : 'Kaydı ekle'}</button>
  </form>
}
