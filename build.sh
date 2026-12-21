#!/usr/bin/env bash
set -euo pipefail
python3 - <<'PY'
from pathlib import Path
import re
import base64
import json

snapshot = Path("upstream-snapshot")
html = (snapshot / "index.html").read_text(encoding="utf-8")

# Public login/landing page SEO only; authenticated user records remain behind login.
seo_tags = """
<title>Mesai Takip | Vardiya ve Mesai Takip Uygulaması</title>
<meta name="description" content="Mesai Takip ile vardiya günlerinizi, çalışma saatlerinizi, fazla mesainizi ve yemek ücretlerinizi kolayca takip edin.">
<meta name="robots" content="index,follow,max-image-preview:large">
<link rel="canonical" href="https://mesai-takip-yeni.vercel.app/">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Mesai Takip">
<meta property="og:title" content="Mesai Takip | Vardiya ve Mesai Takip Uygulaması">
<meta property="og:description" content="Vardiya, çalışma saati, fazla mesai ve yemek ücreti takibi.">
<meta property="og:url" content="https://mesai-takip-yeni.vercel.app/">
"""
html = re.sub(r"<title\b[^>]*>.*?</title>", "", html, flags=re.I | re.S)
html = re.sub(r"<meta\b(?=[^>]*\bname=[\"'](?:description|robots)[\"'])[^>]*>", "", html, flags=re.I)
html = re.sub(r"<link\b(?=[^>]*\brel=[\"']canonical[\"'])[^>]*>", "", html, flags=re.I)
if not re.search(r"</head>", html, flags=re.I):
    raise SystemExit("HTML head was not found; refusing to emit SEO metadata.")
html = re.sub(r"</head>", lambda m: seo_tags + m.group(0), html, count=1, flags=re.I)
js_match = re.search(r'src="([^"]+[.]js)"', html)
css_match = re.search(r'href="([^"]+[.]css)"', html)
if not js_match or not css_match:
    raise SystemExit("Existing deployment asset paths could not be identified.")
js_path, css_path = js_match.group(1), css_match.group(1)
js_file = snapshot / js_path.lstrip("/")
css_file = snapshot / css_path.lstrip("/")
if not js_file.is_file() or not css_file.is_file():
    raise SystemExit(f"Local upstream snapshot is incomplete: {js_file} / {css_file}")
js = js_file.read_text(encoding="utf-8")
css = css_file.read_bytes()

fixes = [
    ('function QE(){const[s,r]=he.useState(null),[i,o]=he.useState(!0),[c,d]=he.useState(!1);return he.useEffect(()=>{Un.auth.getSession().then(({data:h})=>{r(h.session),o(!1)});',
     'function QE(){const[s,r]=he.useState(null),[i,o]=he.useState(!0),[c,d]=he.useState(()=>{const h=new URLSearchParams(window.location.search),p=new URLSearchParams(window.location.hash.slice(1));return h.get("type")==="recovery"||p.get("type")==="recovery"});return he.useEffect(()=>{Un.auth.getSession().then(({data:h})=>{r(h.session);const p=new URLSearchParams(window.location.search),m=new URLSearchParams(window.location.hash.slice(1));(p.get("type")==="recovery"||m.get("type")==="recovery")&&d(!0),o(!1)});'),
    ('d[Ke(P)]?.attended&&v.createElement("em",null)',
     'd[Ke(P)]&&v.createElement("em",null)'),
    ('ar(Cd(He||Hr,nt||En,p))',
     'ar(Math.max(0,Cd(He||Hr,nt||En,p)-(He&&nt&&He<=nt?holidayRows.filter(F=>{const d=new Date(F.holiday_date+"T12:00:00").getDay();return d>0&&d<6&&F.holiday_date>=He&&F.holiday_date<=nt}).reduce((P,F)=>P+Number(F.deduction_hours||0),0):Xt)))'),
    ('KE.has(s)?7.5:WE.has(s)?3.75:0',
     'KE.has(s)?7.5:WE.has(s)?3.75:0'),
    ('value:q.workHours??"",disabled:q.shift==="ÃÂ°zin",onChange:P=>h(F=>({...F,[o]:{...q,workHours:P.target.value.replace(/[^0-9.,]/g,"")}}))',
     'value:q.workHours||"",disabled:q.shift==="ÃÂ°zin",onFocus:P=>P.target.select(),onChange:P=>h(F=>({...F,[o]:{...q,workHours:P.target.value.replace(/[^0-9.,]/g,"")}}))'),
    ('value:q.extraHours??"",onChange:P=>h(F=>({...F,[o]:{...q,extraHours:P.target.value.replace(/[^0-9.,]/g,"")}}))',
     'value:q.extraHours||"",onFocus:P=>P.target.select(),onChange:P=>h(F=>({...F,[o]:{...q,extraHours:P.target.value.replace(/[^0-9.,]/g,"")}}))'),
    ('value:q.mealAllowance??"",onChange:P=>h(F=>({...F,[o]:{...q,mealAllowance:P.target.value.replace(/[^0-9.,]/g,"")}}))',
     'value:q.mealAllowance||"",onFocus:P=>P.target.select(),onChange:P=>h(F=>({...F,[o]:{...q,mealAllowance:P.target.value.replace(/[^0-9.,]/g,"")}}))'),
    ('[Oe,Se]=he.useState("11"),[xt,dn]=he.useState("0"),[Sn,E]=he.useState("0")',
     '[Oe,Se]=he.useState("11"),[xt,dn]=he.useState(""),[Sn,E]=he.useState("")'),
    ('F==="ÃÂ°zin"?Se("0"):Oe==="0"&&Se(String(p.defaultWorkHours))',
     'F==="ÃÂ°zin"?Se(""):(Oe==="0"||Oe==="")&&Se(String(p.defaultWorkHours))'),
    ('value:Oe,disabled:re==="ÃÂ°zin",onFocus:P=>P.target.select(),onBlur:P=>{if(P.target.value.trim()==="")Se("0")},onChange:P=>Se(P.target.value.replace(/[^0-9.,]/g,""))',
     'value:re==="ÃÂ°zin"?"":Oe,disabled:re==="ÃÂ°zin",onFocus:P=>P.target.select(),onChange:P=>Se(P.target.value.replace(/[^0-9.,]/g,""))'),
    ('value:Sn,onFocus:P=>P.target.select(),onBlur:P=>{if(P.target.value.trim()==="")E("0")},onChange:P=>E(P.target.value)',
     'value:Sn,onFocus:P=>P.target.select(),onChange:P=>E(P.target.value)'),

    ('[d,h]=he.useState({}),[p,m]=he.useState(Nl)',
     '[d,h]=he.useState({}),[holidayRows,setHolidayRows]=he.useState([]),[p,m]=he.useState(Nl)'),
    ('if(P==="settings"&&!F){',
     'if(P==="public-holidays"){const{data:W,error:le}=await Un.from("public_holidays").select("holiday_date,deduction_hours").order("holiday_date");if(le)throw le;return{holidays:W||[]}}if(P==="settings"&&!F){'),
    ('const[P,F]=await Promise.all([Mn("shift-days?start=2000-01-01&end=2100-12-31"),Mn("settings")]),W={};',
     'const[P,F,H]=await Promise.all([Mn("shift-days?start=2000-01-01&end=2100-12-31"),Mn("settings"),Mn("public-holidays")]),W={};'),
    ('h(W),F.settings&&m({...Nl,...F.settings})',
     'h(W),setHolidayRows(H.holidays||[]),F.settings&&m({...Nl,...F.settings})'),
    ('Xt=Rt.reduce((P,F)=>P+my(F.date),0)',
     'Xt=holidayRows.filter(F=>{const d=new Date(F.holiday_date+"T12:00:00").getDay();return d>0&&d<6&&F.holiday_date>=Hr&&F.holiday_date<=En}).reduce((P,F)=>P+Number(F.deduction_hours||0),0)'),
    ('Cs=St.reduce((P,F)=>P+my(F.date),0)',
     'Cs=He&&nt&&He<=nt?holidayRows.filter(P=>{const d=new Date(P.holiday_date+"T12:00:00").getDay();return d>0&&d<6&&P.holiday_date>=He&&P.holiday_date<=nt}).reduce((P,F)=>P+Number(F.deduction_hours||0),0):0'),
    ('className:`${z.dayCell} ${z[d[Ke(P)]?.attended?"done":(d[Ke(P)]?.shift??sr(Ke(P),p))==="Gündüz"?"day":(d[Ke(P)]?.shift??sr(Ke(P),p))==="Gece"?"night":"off"]} ${holidayRows.some(F=>F.holiday_date===Ke(P))?"calendar-holiday":""} ${o===Ke(P)?z.selected:""}`',
     'className:`${z.dayCell} ${z[d[Ke(P)]?.attended?"done":(d[Ke(P)]?.shift??sr(Ke(P),p))==="Gündüz"?"day":(d[Ke(P)]?.shift??sr(Ke(P),p))==="Gece"?"night":"off"]} ${holidayRows.some(F=>F.holiday_date===Ke(P))?"calendar-holiday":""} ${o===Ke(P)?z.selected:""}`'),
    ("sr=(s,r)=>{const i=Br(r.cycleAnchorDate),o=Br(s),c=Math.round((o.getTime()-i.getTime())/864e5),d=((c+1)%6+6)%6,h=r.cycleAnchorShift===2?\"Gece\":\"Gündüz\",p=h===\"Gündüz\"?\"Gece\":\"Gündüz\";return d<2?h:d<4?p:\"İzin\"}",
     "sr=(s,r)=>{const i=Br(r.scheduleStartDate||r.cycleAnchorDate),o=Br(s),c=Math.round((o.getTime()-i.getTime())/864e5),a=r.schedulePattern;if(r.scheduleModel===\"weekdays\"){const d=o.getDay()||7,h=(r.scheduleWorkdays||[1,2,3,4,5]).includes(d),t=(a||[]).find(x=>x.type===\"day\"||x.type===\"night\");return h?(t?.type===\"night\"?\"Gece\":\"Gündüz\"):\"İzin\"}if(Array.isArray(a)&&a.length){const total=a.reduce((n,x)=>n+Number(x.days||0),0);if(total>0){let pos=((c%total)+total)%total;for(const x of a){const n=Number(x.days||0);if(pos<n)return x.type===\"night\"?\"Gece\":x.type===\"day\"?\"Gündüz\":\"İzin\";pos-=n}}}const d=((c+1)%6+6)%6,h=r.cycleAnchorShift===2?\"Gece\":\"Gündüz\",p=h===\"Gündüz\"?\"Gece\":\"Gündüz\";return d<2?h:d<4?p:\"İzin\"}"),
    ("if(P===\"settings\"&&!F){const{data:W,error:le}=await Un.from(\"user_settings\").select(\"*\").eq(\"user_id\",s.id).maybeSingle();if(le)throw le;return{settings:W?{cycleAnchorDate:String(W.cycle_anchor_date).slice(0,10),cycleAnchorShift:Number(W.cycle_anchor_shift),payrollStartDay:Number(W.payroll_start_day),monthlyTargetHours:Number(W.monthly_target_hours),defaultWorkHours:Number(W.default_work_hours)}:null}}",
     "if(P===\"settings\"&&!F){const{data:W,error:le}=await Un.from(\"user_settings\").select(\"*\").eq(\"user_id\",s.id).maybeSingle();if(le)throw le;return{settings:W?{cycleAnchorDate:String(W.cycle_anchor_date).slice(0,10),cycleAnchorShift:Number(W.cycle_anchor_shift),payrollStartDay:Number(W.payroll_start_day),monthlyTargetHours:Number(W.monthly_target_hours),defaultWorkHours:Number(W.default_work_hours),scheduleModel:W.schedule_model||\"2day_2night_2off\",schedulePattern:W.schedule_pattern||[{type:\"day\",days:2},{type:\"night\",days:2},{type:\"off\",days:2}],scheduleStartDate:String(W.schedule_start_date||W.cycle_anchor_date).slice(0,10),scheduleWorkdays:W.schedule_workdays||[1,2,3,4,5],dayShiftStart:W.day_shift_start,dayShiftEnd:W.day_shift_end,nightShiftStart:W.night_shift_start,nightShiftEnd:W.night_shift_end}:null}}"),
]

fixes.extend([
    (r'''gy=s=>{const r=s.filter(c=>c.attended),i=r.reduce((c,d)=>c+(d.mealAllowance||0),0),o=r.reduce((c,d)=>{const h=Br(d.date).getDay();return c+(d.shift==="Gündüz"&&h>=1&&h<=5?Math.min(535,d.mealAllowance||0):0)},0);return{total:i,lunch:o,other:i-o}}''',
     r'''gy=s=>{const r=s.filter(c=>c.attended),v=d=>{const n=Number(String(d??0).replace(",", "."));return Number.isFinite(n)?n:0},i=r.reduce((c,d)=>c+v(d.mealAllowance),0),o=r.reduce((c,d)=>{const h=Br(d.date).getDay(),m=v(d.mealAllowance);return c+(d.shift==="Gündüz"&&h>=1&&h<=5?Math.min(535,m):0)},0);return{total:i,lunch:o,other:i-o}}'''),
    (r'''Mt=Rt.reduce((P,F)=>P+(F.attended&&F.workHours||0),0)''',
     r'''Mt=Rt.reduce((P,F)=>P+(F.attended?(Number(String(F.workHours??0).replace(",", "."))||0):0),0)'''),
    (r'''rt=Rt.reduce((P,F)=>P+(F.attended&&F.extraHours||0),0)''',
     r'''rt=Rt.reduce((P,F)=>P+(F.attended?(Number(String(F.extraHours??0).replace(",", "."))||0):0),0)'''),
    (r'''dr=St.reduce((P,F)=>P+(F.attended&&F.workHours||0),0)''',
     r'''dr=St.reduce((P,F)=>P+(F.attended?(Number(String(F.workHours??0).replace(",", "."))||0):0),0)'''),
    (r'''hr=St.reduce((P,F)=>P+(F.attended&&F.extraHours||0),0)''',
     r'''hr=St.reduce((P,F)=>P+(F.attended?(Number(String(F.extraHours??0).replace(",", "."))||0):0),0)'''),
    (r'''yy=(s,r)=>{const i=[];for(let o=new Date(s);o<=r;o.setDate(o.getDate()+1))i.push(Ke(o));return i};function GE''',
     r'''yy=(s,r)=>{const i=[];for(let o=new Date(s);o<=r;o.setDate(o.getDate()+1))i.push(Ke(o));return i};const payrollRange=(date,settings)=>{const current=new Date(date.getFullYear(),date.getMonth(),settings.payrollStartDay,12),start=date>=current?current:new Date(date.getFullYear(),date.getMonth()-1,settings.payrollStartDay,12),end=new Date(start.getFullYear(),start.getMonth()+1,settings.payrollStartDay-1,12);return[start,end]};function GE'''),
    (r'''Rt=he.useMemo(()=>{const P=new Date(r.getFullYear(),r.getMonth(),p.payrollStartDay,12),F=new Date(r.getFullYear(),r.getMonth()+1,p.payrollStartDay-1,12);return yy(P,F).map(W=>d[W]??ys(W,sr(W,p)))},[d,r,p]),Hr=Ke(new Date(r.getFullYear(),r.getMonth(),p.payrollStartDay,12)),En=Ke(new Date(r.getFullYear(),r.getMonth()+1,p.payrollStartDay-1,12))''',
     r'''Rt=he.useMemo(()=>{const[P,F]=payrollRange(ut,p);return yy(P,F).map(W=>d[W]??ys(W,sr(W,p)))},[d,p]),Hr=Ke(payrollRange(ut,p)[0]),En=Ke(payrollRange(ut,p)[1])''')
])

fixes.append((r'''value:q.workHours??"",disabled:q.shift==="İzin",onChange:P=>h(F=>({...F,[o]:{...q,workHours:P.target.value.replace(/[^0-9.,]/g,"")}}))''', r'''value:q.workHours??"",disabled:q.shift==="İzin",onFocus:P=>P.target.select(),onChange:P=>h(F=>({...F,[o]:{...q,workHours:P.target.value.replace(/[^0-9.,]/g,"")}}))'''))

fixes.extend([
    ("Maaş ve fazla mesai", "Mesai Hesaplama"),
    ("MAAŞ TAHMİNİ", "MESAI HESAPLAMA"),
    ("qr=Math.max(0,Mt+rt-(Cd(Hr,En,p)-Xt))", "qr=Math.max(0,Mt+rt+(window.__annualLeaveHoursForRange?window.__annualLeaveHoursForRange(Hr,En):0)-(Cd(Hr,En,p)-Xt))"),
    ("fr=He&&nt&&He<=nt?Math.max(0,dr+hr-(Cd(He,nt,p)-Cs)):0", "fr=He&&nt&&He<=nt?Math.max(0,dr+hr+(window.__annualLeaveHoursForRange?window.__annualLeaveHoursForRange(He,nt):0)-(Cd(He,nt,p)-Cs)):0"),
])

fixes.extend([
    ('[popup,sp]=he.useState(!1),q=d[o]??', '[popup,sp]=he.useState(!1),[leaveRevision,setLeaveRevision]=he.useState(0),leaveEffect=he.useEffect(()=>{const f=()=>setLeaveRevision(x=>x+1);window.addEventListener("annual-leave-loaded",f);return()=>window.removeEventListener("annual-leave-loaded",f)},[]),q=d[o]??'),
    ('v.createElement("div",{className:z.stat},v.createElement("span",null,"Fazla mesai"),v.createElement("strong",null,ar(fr)," sa"))', 'v.createElement("div",{className:z.stat},v.createElement("span",null,"Fazla mesai"),v.createElement("strong",null,ar(fr)," sa")),v.createElement("div",{className:z.stat},v.createElement("span",null,"Toplam mesai"),v.createElement("strong",null,ar(dr+hr)," sa")),v.createElement("div",{className:z.stat},v.createElement("span",null,"Yıllık izin saati"),v.createElement("strong",null,ar(window.__annualLeaveHoursForRange?window.__annualLeaveHoursForRange(He,nt):0)," sa"))'),
])



for old, new in fixes:
    count = js.count(old)
    if count == 1:
        js = js.replace(old, new)
    elif count == 0 and old.startswith("function QE()"):
        if 'return h.get("type")==="recovery"||p.get("type")==="recovery"' in js and "PASSWORD_RECOVERY" in js:
            print("Password recovery handler is already present in the upstream bundle; skipped.")
        else:
            raise SystemExit("Password recovery handler was not found; refusing to build without the required reset-screen fix.")
    elif count == 0:
        print(f"Skipped legacy patch because upstream code has changed: {old[:100]}")
    else:
        raise SystemExit(f"Expected at most one match for targeted fix, found {count}: {old[:180]}")

# Remove the obsolete salary estimate card from the Özet tab only; keep the Mesailer calculator.
if "MAAŞ TAHMİNİ" in js and "RAPOR VE YEDEK" in js:
    summary_label = js.index("MAAŞ TAHMİNİ")
    report_label = js.index("RAPOR VE YEDEK", summary_label)
    summary_section = js.rfind('section"', 0, summary_label)
    report_section = js.rfind('section"', 0, report_label)
    summary_start = js.rfind("v.createElement(", 0, summary_section)
    report_start = js.rfind("v.createElement(", 0, report_section)
    if summary_start < 0 or report_start <= summary_start: raise SystemExit("Could not safely locate the old Özet salary card.")
    js = js[:summary_start] + js[report_start:]
    print("Removed obsolete salary estimate card from Özet; Mesailer calculator preserved.")
else: print("Old summary salary card already absent; skipped removal.")

# Remove only the Mesai Hesaplama card from the Özet tab; preserve Mesailer entry and reports.
calc_label = "MESAI HESAPLAMA"
report_label = "RAPOR VE YEDEK"
if calc_label in js:
    calc_pos = js.index(calc_label)
    report_pos = js.find(report_label, calc_pos)
    section_token = 'v.createElement("section",{className:z.editCard},'
    calc_start = js.rfind(section_token, 0, calc_pos)
    next_section = js.find(section_token, calc_pos)
    if report_pos < 0 or calc_start < 0 or next_section < 0 or next_section > report_pos:
        raise SystemExit("Could not safely isolate the Mesai Hesaplama card.")
    js = js[:calc_start] + js[next_section:]
    print("Removed Mesai Hesaplama card from Özet.")
else:
    print("Mesai Hesaplama card already absent from the app bundle.")

calendar_old = r'''className:`${z.dayCell} ${(()=>{const k=Ke(P),weekday=new Date(k+"T12:00:00").getDay(),holiday=holidayRows.some(F=>F.holiday_date===k);if(weekday===0||weekday===6)return"calendar-weekend";if(holiday)return"calendar-weekday-holiday";return"calendar-regular"})()} ${o===Ke(P)?z.selected:""}`'''
calendar_new = r'''className:`${z.dayCell} ${(()=>{const k=Ke(P),record=d[k],planned=sr(k,p),actual=record?.shift??planned,leave=actual==="İzin"||leaveRows.some(L=>k>=L.start_date&&k<=L.end_date),extra=!!record?.extraShift,shifted=!!record&&actual!==planned,attended=!!record?.attended,today=Ke(ut);if(extra)return"calendar-extra";if(leave)return"calendar-leave";if(shifted)return"calendar-shifted";if(k<today&&!attended&&planned!=="İzin")return"calendar-missed";if(k<=today&&attended)return"calendar-done";return"calendar-neutral"})()} ${o===Ke(P)?z.selected:""}`'''
if js.count(calendar_old) != 1: raise SystemExit(f"Expected exactly one current calendar source match, found {js.count(calendar_old)}; refusing to build.")
js = js.replace(calendar_old, calendar_new, 1)
print("Applied exact six-state calendar color rules.")
print("Six-state calendar color rules are active; legacy three-color patch is superseded.")
legend_old = r'''v.createElement("div",{className:z.legend},v.createElement("span",null,v.createElement("i",{className:"calendar-legend-weekday-holiday"})," Hafta içi resmî tatil"),v.createElement("span",null,v.createElement("i",{className:"calendar-legend-weekend"})," Hafta sonu"),v.createElement("span",null,v.createElement("i",{className:"calendar-legend-regular"})," Diğer günler")))'''
legend_new = r'''v.createElement("div",{className:z.legend},v.createElement("span",null,v.createElement("i",{className:"calendar-legend-missed"})," Devamsızlık"),v.createElement("span",null,v.createElement("i",{className:"calendar-legend-extra"})," Ek vardiya"),v.createElement("span",null,v.createElement("i",{className:"calendar-legend-shifted"})," Kaydırılan"),v.createElement("span",null,v.createElement("i",{className:"calendar-legend-leave"})," İzin"),v.createElement("span",null,v.createElement("i",{className:"calendar-legend-done"})," Katılım"),v.createElement("span",null,v.createElement("i",{className:"calendar-legend-neutral"})," Planlı")))'''
if js.count(legend_old) != 1: raise SystemExit(f"Expected exactly one current legend match, found {js.count(legend_old)}; refusing to build.")
js = js.replace(legend_old, legend_new, 1)
print("Six-state calendar legend is active.")
css += ('[class*="_legend_"] .calendar-legend-missed{background:#fee2e2!important;border:1px solid #f87171!important}[class*="_legend_"] .calendar-legend-extra{background:#dbeafe!important;border:1px solid #60a5fa!important}[class*="_legend_"] .calendar-legend-shifted{background:#fef3c7!important;border:1px solid #fbbf24!important}[class*="_legend_"] .calendar-legend-leave{background:#e5e7eb!important;border:1px solid #9ca3af!important}[class*="_legend_"] .calendar-legend-done{background:#dcfce7!important;border:1px solid #4ade80!important}[class*="_legend_"] .calendar-legend-neutral{background:#f1f5f9!important;border:1px solid #cbd5e1!important]').encode("ascii")
css += ('[class*="_dayCell_"].calendar-missed{background:#fee2e2!important;color:#991b1b!important;border-color:#fca5a5!important}[class*="_dayCell_"].calendar-extra{background:#dbeafe!important;color:#1e40af!important;border-color:#93c5fd!important}[class*="_dayCell_"].calendar-shifted{background:#fef3c7!important;color:#92400e!important;border-color:#fcd34d!important}[class*="_dayCell_"].calendar-leave{background:#e5e7eb!important;color:#374151!important;border-color:#9ca3af!important}[class*="_dayCell_"].calendar-done{background:#dcfce7!important;color:#166534!important;border-color:#86efac!important}[class*="_dayCell_"].calendar-neutral{background:var(--card,#fff)!important;color:var(--text,#172033)!important;border-color:var(--border,#e2e8f0)!important]').encode("ascii")

# Apply the editable work-hours focus fix using a unique literal anchor.
anchor = 'value:q.workHours??"",disabled:q.shift==='
change = ',onChange:P=>h(F=>({...F,[o]:{...q,workHours:P.target.value.replace(/[^0-9.,]/g,"")}}))'
start = js.find(anchor)
end = js.find(change, start)
if start < 0 or end < 0 or js[start:].count(change) != 1:
    raise SystemExit("Could not uniquely locate work-hours input; refusing to deploy incomplete bundle.")
js = js[:end] + ",onFocus:P=>P.target.select()" + js[end:]
print("Applied work-hours focus fix.")

out = Path("dist")
assets = out / "assets"
assets.mkdir(parents=True, exist_ok=True)
(out / "index.html").write_text(html, encoding="utf-8")
(assets / js_path.rsplit("/", 1)[-1]).write_text(js, encoding="utf-8")
(assets / css_path.rsplit("/", 1)[-1]).write_bytes(css)
(out / "weekly-reminder.js").write_text(Path("weekly-reminder.js").read_text(encoding="utf-8"), encoding="utf-8")
(out / "mesai-reminder-sw.js").write_text(Path("mesai-reminder-sw.js").read_text(encoding="utf-8"), encoding="utf-8")
shift_source = Path("shift-settings.js").read_text(encoding="utf-8")
if not shift_source.lstrip().startswith("import "):
    shift_source = base64.b64decode(shift_source).decode("utf-8")
shift_source = shift_source.replace('function makePattern(m){if(m!=="custom")return models[m][1];const map={G:"day",N:"night",I:"off",İ:"off"},out=[];for(const token of $("pattern").value.split(/[;,\\s]+/).map(x=>x.trim().toUpperCase()).filter(Boolean)){const type=map[token];if(!type)throw Error("Özel döngüde G, N veya I kullan.");const last=out[out.length-1];if(last&&last.type===type)last.days++;else out.push({type,days:1})}if(!out.length)throw Error("Özel döngü sırasını gir.");return out}', 'function makePattern(m,first){let p;if(m==="custom"){const map={G:"day",N:"night",I:"off",İ:"off"},out=[];for(const token of $("pattern").value.split(/[;,\\s]+/).map(x=>x.trim().toUpperCase()).filter(Boolean)){const type=map[token];if(!type)throw Error("Özel döngüde G, N veya I kullan.");const last=out[out.length-1];if(last&&last.type===type)last.days++;else out.push({type,days:1})}if(!out.length)throw Error("Özel döngü sırasını gir.");p=out}else p=models[m][1].map(x=>({...x}));if(m==="12_36"){if(first==="night")return p.map(x=>({...x,type:x.type==="day"?"night":x.type}));if(first==="off")return [{type:"off",days:1.5},{type:"day",days:1}];return p}if(first==="night"&&!p.some(x=>x.type==="night"))p=p.map(x=>({...x,type:x.type==="day"?"night":x.type}));let tokens=[];p.forEach(x=>{for(let i=0;i<Math.round(x.days);i++)tokens.push(x.type)});let at=tokens.indexOf(first);if(at<0)throw Error("Seçtiğin ilk vardiya döngüde bulunmuyor.");tokens=tokens.slice(at).concat(tokens.slice(0,at));const out=[];tokens.forEach(type=>{const last=out[out.length-1];if(last&&last.type===type)last.days++;else out.push({type,days:1})});return out}');
shift_source = shift_source.replace('schedule_pattern:makePattern(m),', 'schedule_pattern:makePattern(m,first),');
(out / "shift-settings.js").write_text(shift_source, encoding="utf-8")
html_out = out / "index.html"
page = html_out.read_text(encoding="utf-8")
if "weekly-reminder.js" not in page:
    page = page.replace("</body>", '<script src="/weekly-reminder.js" defer></script></body>')
if "shift-settings.js" not in page:
    page = page.replace("</body>", '<script type="module" src="/shift-settings.js"></script></body>')
if "supabase-js@2" not in page:
    page = page.replace("</head>", '<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script></head>')
# Mesai Merkezi is temporarily suspended; its script is not loaded.
warning_markup = r'''<style>#login-security-warning{color:#c62828;font-size:12px;line-height:1.5;font-weight:600;text-align:center;margin:8px auto 0;max-width:440px;padding:0 12px}</style><script>(()=>{const label="Şifremi unuttum";const warning="GİZLİLİK VE GÜVENLİK UYARISI: Her kullanıcı yalnızca kendi hesabına ait mesai, izin ve yemek kayıtlarını görebilir. Diğer kullanıcılar kişisel bilgilerinize ve kayıtlarınıza erişemez.";const add=()=>{if(document.getElementById("login-security-warning"))return;const target=[...document.querySelectorAll("a,button,[role=button]")].find(el=>el.textContent.replace(/\s+/g," ").trim()===label);if(!target)return;const p=document.createElement("p");p.id="login-security-warning";p.textContent=warning;target.insertAdjacentElement("afterend",p)};const start=()=>{add();new MutationObserver(add).observe(document.body,{childList:true,subtree:true})};if(document.body)start();else document.addEventListener("DOMContentLoaded",start,{once:true})})();</script>'''
if "login-security-warning" not in page:
    page = page.replace("</body>", warning_markup + "</body>")
html_out.write_text(page, encoding="utf-8")
(out / "announcements.js").write_text(Path("announcements.js").read_text(encoding="utf-8"), encoding="utf-8")
(out / "dashboard-tools.js").write_text(Path("dashboard-tools.js").read_text(encoding="utf-8"), encoding="utf-8")
(out / "calendar-extras.js").write_text(Path("calendar-extras.js").read_text(encoding="utf-8"), encoding="utf-8")
(out / "annual-leave.js").write_text(Path("annual-leave.js").read_text(encoding="utf-8"), encoding="utf-8")
(out / "leave-manager.js").write_text(Path("leave-manager.js").read_text(encoding="utf-8"), encoding="utf-8")
(out / "overtime-calculator.js").write_text(Path("overtime-calculator.js").read_text(encoding="utf-8"), encoding="utf-8")
ai_assistant = (snapshot / "ai-assistant.js").read_text(encoding="utf-8")
(out / "ai-assistant.js").write_text(ai_assistant, encoding="utf-8")
if "dashboard-tools.js" not in page:
    page = page.replace("</body>", '<script src="/dashboard-tools.js" defer></script></body>')
if "calendar-extras.js" not in page:
    page = page.replace("</body>", '<script src="/calendar-extras.js" defer></script></body>')
if "annual-leave.js" not in page:
    page = page.replace("</body>", '<script src="/annual-leave.js" defer></script></body>')
if "leave-manager.js" not in page:
    page = page.replace("</body>", '<script src="/leave-manager.js" defer></script></body>')
if "overtime-calculator.js" not in page:
    page = page.replace("</body>", '<script src="/overtime-calculator.js" defer></script></body>')
# Installable PWA metadata and the existing push-capable service worker.
if "rel=\"manifest\"" not in page:
    page = page.replace("</head>", '<link rel="manifest" href="/manifest.json"><meta name="theme-color" content="#0f766e"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="default"><meta name="apple-mobile-web-app-title" content="Mesai Takip"><link rel="apple-touch-icon" href="/icons/icon-192.png"></head>')
if "pwa-install.js" not in page:
    page = page.replace("</body>", '<script src="/pwa-install.js" defer></script></body>')
(out / "pwa-install.js").write_text(Path("pwa-install.js").read_text(encoding="utf-8"), encoding="utf-8")
(out / "mesai-reminder-sw.js").write_text(Path("mesai-reminder-sw.js").read_text(encoding="utf-8"), encoding="utf-8")
(out / "manifest.json").write_text(json.dumps({"id":"/","name":"Mesai Takip","short_name":"Mesai Takip","description":"Vardiya, mesai, izin ve yemek takibi","start_url":"/","scope":"/","display":"standalone","orientation":"portrait","background_color":"#ffffff","theme_color":"#0f766e","icons":[{"src":"/icons/icon-192.png","sizes":"192x192","type":"image/png","purpose":"any maskable"},{"src":"/icons/icon-512.png","sizes":"512x512","type":"image/png","purpose":"any maskable"}]},ensure_ascii=False,indent=2),encoding="utf-8")
import struct, zlib

def png_icon(size):
    # Clean teal app tile with white clock motif, rendered without external dependencies.
    rows=[]
    cx=cy=size/2; radius=size*.34
    for y in range(size):
        row=bytearray([0])
        for x in range(size):
            dx=x-cx; dy=y-cy
            if dx*dx+dy*dy <= radius*radius:
                col=(15,118,110,255)
            else: col=(255,255,255,0)
            # white clock rim and hands
            dist=(dx*dx+dy*dy)**.5
            if abs(dist-size*.235)<size*.022 or (abs(dx)<size*.022 and -size*.02<dy<size*.17) or (abs(dy)<size*.022 and -size*.02<dx<size*.17): col=(255,255,255,255)
            row.extend(col)
        rows.append(bytes(row))
    raw=b''.join(rows)
    def chunk(t,d): return struct.pack('>I',len(d))+t+d+struct.pack('>I',zlib.crc32(t+d)&0xffffffff)
    return bytes([137,80,78,71,13,10,26,10])+chunk(b'IHDR',struct.pack('>2I5B',size,size,8,6,0,0,0))+chunk(b'IDAT',zlib.compress(raw,9))+chunk(b'IEND',b'')
(out / "icons").mkdir(exist_ok=True)
for n in (192,512): (out / "icons" / f"icon-{n}.png").write_bytes(png_icon(n))
html_out.write_text(page, encoding="utf-8")
# Mesai Merkezi asset intentionally omitted while the feature is suspended.
(out / "mesai-center.js").unlink(missing_ok=True)
(out / "admin.html").write_text(Path("admin.html").read_text(encoding="utf-8"), encoding="utf-8")
(out / "robots.txt").write_text("User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: https://mesai-takip-yeni.vercel.app/sitemap.xml\n", encoding="utf-8")
(out / "sitemap.xml").write_text("""<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>https://mesai-takip-yeni.vercel.app/</loc></url></urlset>
""", encoding="utf-8")
print("Built Mesai Takip: exact reference-site prorated 180h target and public_holidays deduction_hours for payroll/custom periods, editable inputs, popup and reminders.")
PY
