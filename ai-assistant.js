(() => {
  "use strict";
  if (window.__mesaiAiAssistantLoaded) return;
  window.__mesaiAiAssistantLoaded = true;
  const style = document.createElement("style");
  style.textContent = `
    html,body,#root{width:100%;min-height:100%;margin:0}
    body{min-height:100dvh}
    [class*="_page_14irx_1"]{width:100%;max-width:900px;min-height:100dvh;box-sizing:border-box;margin:0 auto;padding:clamp(16px,2vw,28px) clamp(12px,2.5vw,24px) 38px}
    [class*="_summary_14irx_1"],[class*="_calendarSection_14irx_1"],[class*="_editCard_14irx_1"]{width:100%;box-sizing:border-box}
    [class*="_tabs_14irx_1"]{width:100%;box-sizing:border-box}
    @media(min-width:1100px){[class*="_statsGrid_14irx_1"]{grid-template-columns:repeat(4,minmax(0,1fr))}[class*="_page_14irx_1"]{gap:20px}}
    @media(max-width:640px){[class*="_page_14irx_1"]{padding:12px 10px calc(24px + env(safe-area-inset-bottom));gap:12px}[class*="_todayCard_14irx_1"],[class*="_summary_14irx_1"],[class*="_calendarSection_14irx_1"],[class*="_editCard_14irx_1"]{border-radius:14px;padding:13px}[class*="_todayShift_14irx_1"]{font-size:30px}[class*="_fields_14irx_1"]{grid-template-columns:minmax(0,1fr)}[class*="_sectionHeading_14irx_1"]{align-items:flex-start;flex-wrap:wrap}[class*="_dayCell_14irx_1"]{font-size:11px;min-height:36px}[class*="_dayCell_14irx_1"] i{font-size:8px}}
    #mesai-ai-launcher{position:fixed;right:18px;bottom:calc(82px + env(safe-area-inset-bottom));z-index:2147483000;width:54px;height:54px;display:grid;place-items:center;border:0;border-radius:50%;background:#0f766e;color:#fff;padding:0;box-shadow:0 5px 22px #0003;cursor:pointer;transition:transform .16s ease,background .16s ease}#mesai-ai-launcher:hover{background:#0b625b;transform:translateY(-2px)}#mesai-ai-launcher:focus-visible{outline:3px solid #99f6e4;outline-offset:3px}
    #mesai-ai-panel{position:fixed;right:16px;bottom:78px;z-index:2147483000;width:min(470px,calc(100vw - 32px));height:min(760px,calc(100dvh - 110px));background:#fff;color:#17202a;border:1px solid #dbe3e8;border-radius:18px;box-shadow:0 12px 40px #0003;display:none;overflow:hidden;font:14px system-ui,-apple-system,sans-serif}
    #mesai-ai-panel.open{display:flex;flex-direction:column}#mesai-ai-head{display:flex;align-items:center;justify-content:space-between;padding:13px 15px;background:#0f766e;color:white;flex-shrink:0}
    #mesai-ai-head strong{font-size:15px}#mesai-ai-head small{display:block;font-size:11px;opacity:.85;margin-top:2px}#mesai-ai-close{border:0;background:transparent;color:white;font-size:24px;cursor:pointer;line-height:1;padding:2px 5px}
    #mesai-ai-shortcuts{display:flex;gap:7px;flex-wrap:wrap;padding:10px;background:#fff;border-bottom:1px solid #e5e7eb;flex-shrink:0}
    #mesai-ai-shortcuts button{border:1px solid #cbd5e1;background:#f8fafc;color:#164e49;border-radius:999px;padding:7px 10px;font:600 11px system-ui;cursor:pointer}
    #mesai-ai-messages{flex:1;min-height:0;overflow:auto;padding:13px;background:#f7faf9;display:flex;flex-direction:column;gap:10px;overscroll-behavior:contain}.mesai-ai-msg{max-width:92%;padding:10px 12px;border-radius:13px;white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.5}
    .mesai-ai-msg.user{align-self:flex-end;background:#d9f3ee;color:#12463f;border-bottom-right-radius:4px}.mesai-ai-msg.bot{align-self:flex-start;background:#fff;border:1px solid #e4e9ec;border-bottom-left-radius:4px}
    #mesai-ai-note{font-size:10px;line-height:1.4;color:#667085;padding:6px 12px 0;background:#fff;flex-shrink:0}#mesai-ai-form{display:flex;gap:8px;padding:10px;border-top:1px solid #e5e7eb;background:#fff;flex-shrink:0;padding-bottom:calc(10px + env(safe-area-inset-bottom))}
    #mesai-ai-input{flex:1;min-width:0;border:1px solid #cbd5e1;border-radius:11px;padding:11px;font:14px system-ui;outline:none}#mesai-ai-input:focus{border-color:#0f766e;box-shadow:0 0 0 2px #0f766e22}
    #mesai-ai-send{border:0;border-radius:11px;padding:0 14px;background:#0f766e;color:white;font-weight:600;cursor:pointer}#mesai-ai-send:disabled{opacity:.55;cursor:wait}
    #leave-page-overlay .lp-body,#overtime-page-overlay .op-body{width:100%;max-width:none;box-sizing:border-box;padding:clamp(12px,2vw,30px)}
    @media(max-width:640px){#mesai-ai-launcher{right:16px;bottom:calc(78px + env(safe-area-inset-bottom));width:50px;height:50px}#mesai-ai-panel{inset:0;width:100vw;height:100dvh;max-height:100dvh;border:0;border-radius:0;bottom:auto;right:auto;padding-top:env(safe-area-inset-top)}#mesai-ai-panel.open{display:flex}#mesai-ai-head{padding-top:12px}#mt-shift-overlay{padding:0;align-items:stretch}#mt-shift-panel{width:100vw;height:100dvh;max-height:100dvh;border-radius:0;box-sizing:border-box;padding:calc(18px + env(safe-area-inset-top)) 16px calc(18px + env(safe-area-inset-bottom))}}
  `;
  document.head.appendChild(style);
  function accessToken() {
    try { for (let i=0;i<localStorage.length;i++){const key=localStorage.key(i);if(!key||!key.startsWith("sb-")||!key.endsWith("-auth-token"))continue;const session=JSON.parse(localStorage.getItem(key)||"{}");if(session&&typeof session.access_token==="string")return session.access_token;} } catch (_) {}
    return "";
  }
  const destinations = [
    {label:"Takvim", id:null, tab:"Takvim"},
    {label:"Mesai girişi", id:null, tab:"Mesailer"},
    {label:"Özet", id:null, tab:"Özet"},
    {label:"İzinlerim", id:"leave-management-open"},
    {label:"Vardiya Ayarları", id:"mt-shift-open"},
    {label:"Mesai Hesaplama", id:"overtime-page-open"},
    {label:"Gelir – Gider", id:"income-expense-open"},
  ];
  function navigate(item) {
    if (item.id) {
      const target=document.getElementById(item.id);
      if(target){target.click();return true;}
    }
    if(item.tab){
      const target=[...document.querySelectorAll("nav button,button,[role=tab]")].find(el=>(el.textContent||"").trim()===item.tab);
      if(target){
        target.click();
        if(item.subtab)setTimeout(()=>{const sub=[...document.querySelectorAll("[data-shift-tab]")].find(el=>el.dataset.shiftTab===item.subtab);sub?.click()},180);
        return true;
      }
    }
    return false;
  }
  function removeAnnouncementBoard() {
    const normalize = value => String(value || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLocaleLowerCase("tr-TR")
      .replace(/[^a-z0-9]/g, "");
    document.getElementById("mesai-announcement-launcher")?.remove();
    document.getElementById("mesai-announcement-panel")?.remove();
    const selectors = "#mesai-ai-shortcuts button, #mesai-ai-panel button, #mesai-ai-panel a, #mesai-ai-panel [role=button], #mesai-ai-panel [role=tab], button, a, [role=button], [role=tab]";
    for (const el of document.querySelectorAll(selectors)) {
      const label = normalize([
        el.textContent,
        el.getAttribute("aria-label"),
        el.getAttribute("title")
      ].join(" "));
      if (label.includes("duyurupanosu") || label.includes("duyurular")) {
        el.remove();
      }
    }
    const panel = document.getElementById("mesai-ai-panel");
    if (panel) {
      for (const el of panel.querySelectorAll("[aria-label], [title], [data-testid], section, article")) {
        const label = normalize([
          el.textContent,
          el.getAttribute("aria-label"),
          el.getAttribute("title")
        ].join(" "));
        if (label.includes("duyurupanosu") || label === "duyurular") el.remove();
      }
    }
  }
  removeAnnouncementBoard();
  let cleanupTimer=null;
  const announcementCleanupObserver=new MutationObserver(()=>{
    if(cleanupTimer!==null)return;
    cleanupTimer=setTimeout(()=>{
      cleanupTimer=null;
      announcementCleanupObserver.disconnect();
      try{removeAnnouncementBoard();}
      finally{if(document.documentElement)announcementCleanupObserver.observe(document.documentElement,{childList:true,subtree:true});}
    },120);
  });
  if (document.documentElement) announcementCleanupObserver.observe(document.documentElement,{childList:true,subtree:true});
  function isLoginScreen(){return !!document.querySelector('[class*="_authPage_"]');}
  function removeAssistantFromLogin(){if(!isLoginScreen())return;document.getElementById("mesai-ai-launcher")?.remove();document.getElementById("mesai-ai-panel")?.remove();}
  function mount() {
    if(isLoginScreen()){removeAssistantFromLogin();return;}
    if(document.getElementById("mesai-ai-launcher")||!accessToken())return;
    const launcher=document.createElement("button");launcher.id="mesai-ai-launcher";launcher.type="button";launcher.innerHTML='<svg viewBox="0 0 24 24" width="29" height="29" aria-hidden="true" focusable="false"><path d="M12 3v2M8 5h8a4 4 0 0 1 4 4v7a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V9a4 4 0 0 1 4-4Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M8.5 11h.01M15.5 11h.01M9 15h6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M2 11v3M22 11v3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';launcher.setAttribute("aria-label","Mesai Takip asistanını aç");launcher.title="Mesai Takip asistanı";
    const panel=document.createElement("section");panel.id="mesai-ai-panel";panel.setAttribute("aria-label","Mesai Takip yapay zekâ asistanı");panel.setAttribute("aria-hidden","true");
    const header=document.createElement("div");header.id="mesai-ai-head";const heading=document.createElement("div");const strong=document.createElement("strong");strong.textContent="Mesai Takip Asistanı";const sub=document.createElement("small");sub.textContent="Kayıtlarınızı hazırlar; onayınızla işler";heading.append(strong,sub);
    const close=document.createElement("button");close.id="mesai-ai-close";close.type="button";close.textContent="×";close.setAttribute("aria-label","Kapat");header.append(heading,close);
    const shortcuts=document.createElement("nav");shortcuts.id="mesai-ai-shortcuts";shortcuts.setAttribute("aria-label","Hızlı sayfa geçişleri");
    const messagesEl=document.createElement("div");messagesEl.id="mesai-ai-messages";
    const note=document.createElement("div");note.id="mesai-ai-note";note.textContent="Asistan kendi kayıtlarınızı okuyabilir ve izin, mesai veya yemek girişini onayınızla kaydedebilir. Onay vermeden hiçbir kayıt değiştirilmez. İşlem taslakları 15 dakika geçerlidir. Parola veya doğrulama kodu paylaşmayın.";
    const form=document.createElement("form");form.id="mesai-ai-form";const input=document.createElement("input");input.id="mesai-ai-input";input.type="text";input.maxLength=800;input.autocomplete="off";input.placeholder="Örn. 25.12.2026 için yıllık izin gir";input.setAttribute("aria-label","Sorunuzu yazın");
    const send=document.createElement("button");send.id="mesai-ai-send";send.type="submit";send.textContent="Gönder";form.append(input,send);
    const HISTORY_KEY="mesai-ai-chat-history-v3";
    let history=[];try{const saved=JSON.parse(localStorage.getItem(HISTORY_KEY)||"[]");if(Array.isArray(saved))history=saved.filter(m=>m&&(m.role==="user"||m.role==="assistant")&&typeof m.content==="string").slice(-10);}catch(_){}
    let busy=false;
    function saveHistory(){try{localStorage.setItem(HISTORY_KEY,JSON.stringify(history.slice(-10)));}catch(_){}}
    function speak(text){if(!("speechSynthesis" in window))return;window.speechSynthesis.cancel();const utterance=new SpeechSynthesisUtterance(text);utterance.lang="tr-TR";utterance.rate=1;window.speechSynthesis.speak(utterance);}
    function addMessage(text,who){const item=document.createElement("div");item.className="mesai-ai-msg "+who;const content=document.createElement("span");content.textContent=text;item.appendChild(content);if(who==="bot"){const audio=document.createElement("button");audio.type="button";audio.textContent="🔊";audio.title="Yanıtı sesli oku";audio.setAttribute("aria-label","Yanıtı sesli oku");audio.style.cssText="display:block;margin-top:6px;border:0;background:transparent;cursor:pointer;padding:2px 4px;font-size:16px";audio.addEventListener("click",()=>speak(text));item.appendChild(audio);}messagesEl.appendChild(item);messagesEl.scrollTop=messagesEl.scrollHeight;}
    function addPendingAction(pending){const item=document.createElement("div");item.className="mesai-ai-msg bot";const title=document.createElement("strong");title.textContent="Kaydedilecek işlem";const detail=document.createElement("div");detail.textContent=pending.description||"İşlem ayrıntısı";detail.style.cssText="margin:7px 0;white-space:pre-wrap";const hint=document.createElement("small");hint.textContent="Henüz kaydedilmedi. Onaylarsanız uygulamaya işlenecek.";const actions=document.createElement("div");actions.style.cssText="display:flex;gap:8px;margin-top:10px";const approve=document.createElement("button");approve.type="button";approve.textContent=["leave_delete","shift_delete","income_expense_delete"].includes(pending.type)?"Onayla ve kaldır":"Onayla ve kaydet";approve.style.cssText="background:#0f766e;color:#fff;border:0;border-radius:8px;padding:9px 11px;font-weight:700";const cancel=document.createElement("button");cancel.type="button";cancel.textContent="İptal";cancel.style.cssText="background:#e5e7eb;color:#334155;border:0;border-radius:8px;padding:9px 11px";approve.addEventListener("click",async()=>{approve.disabled=cancel.disabled=true;approve.textContent="Kaydediliyor…";try{const r=await fetch("https://dtimfuvwzfuidyggnuxu.supabase.co/functions/v1/ai-assistant",{method:"POST",headers:{"Content-Type":"application/json","apikey":"sb_publishable_3JRmUu8drzRij8ld9HUB4w_GdMyUide","Authorization":"Bearer "+accessToken()},body:JSON.stringify({action:"confirm",pendingId:pending.id})});const d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.error||"Kayıt yapılamadı.");const msg=String(d.answer||"Kayıt tamamlandı.");history.push({role:"assistant",content:msg});saveHistory();addMessage(msg,"bot");item.remove();window.dispatchEvent(new Event("mesai:shifts-updated"));window.dispatchEvent(new Event("mesai:leaves-updated"));window.dispatchEvent(new Event("mesai:finance-updated"));}catch(e){approve.disabled=cancel.disabled=false;approve.textContent=["leave_delete","shift_delete","income_expense_delete"].includes(pending.type)?"Onayla ve kaldır":"Onayla ve kaydet";addMessage(e.message||"Kayıt sırasında hata oluştu.","bot");}});cancel.addEventListener("click",async()=>{approve.disabled=cancel.disabled=true;try{await fetch("https://dtimfuvwzfuidyggnuxu.supabase.co/functions/v1/ai-assistant",{method:"POST",headers:{"Content-Type":"application/json","apikey":"sb_publishable_3JRmUu8drzRij8ld9HUB4w_GdMyUide","Authorization":"Bearer "+accessToken()},body:JSON.stringify({action:"cancel",pendingId:pending.id})});}catch(_){}item.remove();addMessage("İşlem iptal edildi; kayıt oluşturulmadı.","bot");});actions.append(approve,cancel);item.append(title,detail,hint,actions);messagesEl.appendChild(item);messagesEl.scrollTop=messagesEl.scrollHeight;}
    destinations.forEach(item=>{const b=document.createElement("button");b.type="button";b.textContent=item.label;b.addEventListener("click",()=>{if(navigate(item)){panel.classList.remove("open");panel.style.display="none";panel.setAttribute("aria-hidden","true");}else addMessage("Bu bölüm bu ekranda görünmüyor. Menüden açın; isterseniz nasıl ulaşacağınızı tarif edebilirim.","bot");});shortcuts.appendChild(b);});
    if(history.length){history.forEach(m=>addMessage(m.content,m.role==="assistant"?"bot":"user"));}else{const welcome="Merhaba! Ben Mesai Takip AI. Vardiya, çalışma ve ek mesai saatlerinizi hesaplayabilir; yemek ve izin kayıtlarınızı inceleyebilirim. Normal izin, yıllık izin, mesai, ek mesai ve yemek girişlerini önce onayınıza sunarım. Onayınız olmadan kayıt yapmam. Ne öğrenmek veya yapmak istersiniz?";history.push({role:"assistant",content:welcome});saveHistory();addMessage(welcome,"bot");}
    const clear=document.createElement("button");clear.type="button";clear.textContent="Temizle";clear.title="Sohbet geçmişini temizle";clear.style.cssText="border:1px solid #ffffff66;background:#ffffff18;color:white;border-radius:8px;padding:5px 8px;font-size:11px;cursor:pointer;margin-left:auto;margin-right:10px";clear.addEventListener("click",()=>{history=[];saveHistory();messagesEl.replaceChildren();const welcome="Sohbet temizlendi. Mesai Takip kayıtlarınız hakkında ne öğrenmek istersiniz?";history.push({role:"assistant",content:welcome});saveHistory();addMessage(welcome,"bot");if(window.speechSynthesis)window.speechSynthesis.cancel();});header.insertBefore(clear,close);
    const mic=document.createElement("button");mic.type="button";mic.textContent="🎙";mic.title="Sesli soru sor";mic.setAttribute("aria-label","Sesli soru sor");mic.style.cssText="border:1px solid #cbd5e1;border-radius:11px;background:#f8fafc;padding:0 11px;font-size:17px;cursor:pointer";form.insertBefore(mic,send);
    const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;if(Recognition){const recognition=new Recognition();recognition.lang="tr-TR";recognition.interimResults=false;recognition.maxAlternatives=1;mic.addEventListener("click",()=>{try{recognition.start();mic.textContent="⏺";}catch(_){}});recognition.onresult=e=>{input.value=e.results?.[0]?.[0]?.transcript||"";input.focus();mic.textContent="🎙";};recognition.onerror=()=>{mic.textContent="🎙";};recognition.onend=()=>{mic.textContent="🎙";};}else{mic.disabled=true;mic.title="Bu tarayıcı sesli yazmayı desteklemiyor";mic.style.opacity=".45";}
    launcher.addEventListener("click",()=>{panel.style.display="flex";panel.style.flexDirection="column";panel.classList.add("open");panel.setAttribute("aria-hidden","false");window.requestAnimationFrame(()=>input.focus());});close.addEventListener("click",()=>{panel.classList.remove("open");panel.style.display="none";panel.setAttribute("aria-hidden","true");});
    form.addEventListener("submit",async event=>{event.preventDefault();const question=input.value.trim();if(!question||busy)return;if(!accessToken()){addMessage("Oturum doğrulanamadı. Lütfen uygulamaya yeniden giriş yapın.","bot");return;}input.value="";history.push({role:"user",content:question});saveHistory();addMessage(question,"user");busy=true;send.disabled=true;send.textContent="…";
      try{const response=await fetch("https://dtimfuvwzfuidyggnuxu.supabase.co/functions/v1/ai-assistant",{method:"POST",headers:{"Content-Type":"application/json","apikey":"sb_publishable_3JRmUu8drzRij8ld9HUB4w_GdMyUide","Authorization":"Bearer "+accessToken()},body:JSON.stringify({messages:history.slice(-8)})});const data=await response.json().catch(()=>({}));if(!response.ok)throw new Error(data.error||"Asistan şu anda yanıt veremiyor.");const answer=String(data.answer||"").trim()||"Şu anda yanıt oluşturamadım. Lütfen tekrar deneyin.";history.push({role:"assistant",content:answer});saveHistory();addMessage(answer,"bot");if(data.pendingAction)addPendingAction(data.pendingAction);}
      catch(error){addMessage(error&&error.message?error.message:"Bağlantı kurulamadı. Lütfen tekrar deneyin.","bot");}
      finally{busy=false;send.disabled=false;send.textContent="Gönder";input.focus();}
    });
    panel.append(header,shortcuts,messagesEl,note,form);
    document.body.append(launcher,panel);
  }
  function start(){if(!document.body){document.addEventListener("DOMContentLoaded",start,{once:true});return;}if(isLoginScreen())removeAssistantFromLogin();else if(accessToken())mount();const syncAssistant=()=>{if(isLoginScreen()){removeAssistantFromLogin();return;}if(accessToken())mount();};let mountTimer=null;const observer=new MutationObserver(()=>{if(mountTimer!==null)return;mountTimer=setTimeout(()=>{mountTimer=null;syncAssistant();},150);});observer.observe(document.documentElement,{childList:true,subtree:true});window.addEventListener("storage",syncAssistant);window.addEventListener("pageshow",syncAssistant);}start();
})();
