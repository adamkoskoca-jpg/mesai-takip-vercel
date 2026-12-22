import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import { neon, neonConfigured } from './neon'
import { FinanceEntryForm } from './FinanceEntryForm'

type Session = { user: { id: string; email?: string; name?: string } }
type ShiftDay = { id: string; work_date: string; shift_type: string; work_duration_hours: number; extra_shift_hours: number; attended: boolean; meal_allowance: number }
type Entry = { id: string; entry_type: string; entry_date: string; category: string; description: string | null; amount: number }

const money = (n: number) => new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', maximumFractionDigits: 2 }).format(n)
const dateLabel = (s: string) => new Intl.DateTimeFormat('tr-TR', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(s + 'T12:00:00'))

export default function App() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [tab, setTab] = useState<'shifts' | 'finance'>('shifts')
  const [shifts, setShifts] = useState<ShiftDay[]>([])
  const [entries, setEntries] = useState<Entry[]>([])

  const loadData = useCallback(async () => {
    if (!neon || !session) return
    setBusy(true); setError('')
    try {
      const [s, f] = await Promise.all([
        neon.from('shift_days').select('id,work_date,shift_type,work_duration_hours,extra_shift_hours,attended,meal_allowance').order('work_date', { ascending: false }).limit(45),
        neon.from('income_expense_entries').select('id,entry_type,entry_date,category,description,amount').order('entry_date', { ascending: false }).limit(100),
      ])
      if (s.error) throw s.error
      if (f.error) throw f.error
      setShifts((s.data ?? []) as ShiftDay[])
      setEntries((f.data ?? []) as Entry[])
    } catch (e) { setError(e instanceof Error ? e.message : 'Kayıtlar yüklenemedi.') }
    finally { setBusy(false) }
  }, [session])

  useEffect(() => {
    let alive = true
    async function restore() {
      if (!neon) { setLoading(false); return }
      try {
        const result = await neon.auth.getSession()
        if (alive) setSession((result.data?.session ?? null) as Session | null)
      } catch (e) { if (alive) setError(e instanceof Error ? e.message : 'Oturum kontrol edilemedi.') }
      finally { if (alive) setLoading(false) }
    }
    void restore()
    if (!neon) return () => { alive = false }
    const { data } = neon.auth.onAuthStateChange((_event: string, next: unknown) => { if (alive) setSession((next ?? null) as Session | null) })
    return () => { alive = false; data.subscription.unsubscribe() }
  }, [])

  useEffect(() => { void loadData() }, [loadData])

  const totals = useMemo(() => {
    const income = entries.filter(x => x.entry_type === 'income').reduce((s, x) => s + Number(x.amount), 0)
    const expense = entries.filter(x => x.entry_type === 'expense').reduce((s, x) => s + Number(x.amount), 0)
    return { income, expense, balance: income - expense }
  }, [entries])

  async function signIn(e: FormEvent) {
    e.preventDefault()
    if (!neon) return
    setBusy(true); setError('')
    try {
      const result = await neon.auth.signInWithPassword({ email: email.trim(), password })
      if (result.error) throw result.error
      setSession((result.data.session ?? null) as Session | null)
    } catch (err) { setError(err instanceof Error ? err.message : 'Giriş başarısız.') }
    finally { setBusy(false) }
  }

  async function toggleAttendance(item: ShiftDay) {
    if (!neon) return
    setBusy(true); setError('')
    try {
      const result = await neon.from('shift_days').update({ attended: !item.attended }).eq('id', item.id)
      if (result.error) throw result.error
      await loadData()
    } catch (e) { setError(e instanceof Error ? e.message : 'Devam durumu güncellenemedi.') }
    finally { setBusy(false) }
  }

  async function signOut() {
    if (!neon) return
    await neon.auth.signOut()
    setSession(null); setShifts([]); setEntries([])
  }

  if (!neonConfigured) return <main className="screen"><section className="panel"><h1>Mesai Takip</h1><p>Neon test bağlantısı yapılandırılmamış.</p><p className="muted">Vercel önizlemesine VITE_NEON_AUTH_URL ve VITE_NEON_DATA_API_URL değişkenleri eklenmeli.</p></section></main>
  if (loading) return <main className="screen"><section className="panel">Oturum kontrol ediliyor…</section></main>
  if (!session) return <main className="screen"><form className="panel login" onSubmit={signIn}>
    <div className="eyebrow">KİŞİSEL ÇALIŞMA PANELİ</div><h1>Mesai Takip</h1>
    <p className="muted">Vardiya ve mesai kayıtlarına erişmek için hesabınla giriş yap.</p>
    <label>E-posta<input type="email" autoComplete="username" value={email} onChange={e => setEmail(e.target.value)} required /></label>
    <label>Şifre<input type="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} required /></label>
    {error && <p className="error">{error}</p>}<button disabled={busy}>{busy ? 'Giriş yapılıyor…' : 'Giriş yap'}</button>
    <p className="muted small">Bu önizleme Neon test veritabanına bağlıdır; canlı sistemden ayrıdır.</p>
  </form></main>

  return <main className="app">
    <header className="topbar"><div><div className="eyebrow">KİŞİSEL ÇALIŞMA PANELİ</div><h1>Mesai Takip</h1></div><button className="ghost" onClick={signOut}>Çıkış</button></header>
    <section className="summary"><article><span>Gelir</span><strong>{money(totals.income)}</strong></article><article><span>Gider</span><strong>{money(totals.expense)}</strong></article><article><span>Bakiye</span><strong>{money(totals.balance)}</strong></article></section>
    <nav className="tabs"><button className={tab === 'shifts' ? 'active' : ''} onClick={() => setTab('shifts')}>Vardiyalar</button><button className={tab === 'finance' ? 'active' : ''} onClick={() => setTab('finance')}>Gelir–Gider</button></nav>
    {error && <p className="error notice">{error}</p>}{busy && <p className="muted notice">Kayıtlar yükleniyor…</p>}
    {tab === 'shifts' ? <section className="panel"><div className="section-head"><h2>Son vardiyalar</h2><span className="muted">{shifts.length} kayıt</span></div>
      {shifts.length === 0 ? <p className="muted">Henüz vardiya kaydı bulunamadı.</p> : <div className="table-wrap"><table><thead><tr><th>Tarih</th><th>Vardiya</th><th>Saat</th><th>Durum</th><th>Yemek</th></tr></thead><tbody>{shifts.map(x => <tr key={x.id}><td>{dateLabel(x.work_date)}</td><td>{x.shift_type}</td><td>{Number(x.work_duration_hours) + Number(x.extra_shift_hours)} sa</td><td><button className={x.attended ? 'inline-action done' : 'inline-action'} onClick={() => void toggleAttendance(x)}>{x.attended ? 'Gidildi ✓' : 'İşe gittim'}</button></td><td>{money(Number(x.meal_allowance))}</td></tr>)}</tbody></table></div>}
    </section> : <><FinanceEntryForm onSaved={() => void loadData()} /><section className="panel"><div className="section-head"><h2>Gelir–Gider kayıtları</h2><span className="muted">{entries.length} kayıt</span></div>
      {entries.length === 0 ? <p className="muted">Henüz gelir veya gider kaydı bulunamadı.</p> : <div className="table-wrap"><table><thead><tr><th>Tarih</th><th>Tür</th><th>Kategori</th><th>Açıklama</th><th>Tutar</th></tr></thead><tbody>{entries.map(x => <tr key={x.id}><td>{dateLabel(x.entry_date)}</td><td>{x.entry_type === 'income' ? 'Gelir' : 'Gider'}</td><td>{x.category}</td><td>{x.description || '—'}</td><td>{money(Number(x.amount))}</td></tr>)}</tbody></table></div>}
    </section></>}
    <footer>Neon test ortamı · Canlı sistemden ayrı</footer>
  </main>
}
