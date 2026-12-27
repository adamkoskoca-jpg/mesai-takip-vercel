(function(){
  "use strict";
  if (window.__mesaiPwaInstallReady) return;
  window.__mesaiPwaInstallReady = true;
  let deferredPrompt = null;
  const standalone = () => window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) && !window.MSStream;
  const style = document.createElement("style");
  style.textContent = ".mesai-pwa-install{position:fixed;left:auto!important;right:16px!important;top:auto!important;bottom:calc(18px + env(safe-area-inset-bottom))!important;transform:none!important;z-index:9998;border:0;border-radius:999px;padding:11px 16px;background:#0f766e;color:#fff;font:600 13px system-ui;box-shadow:0 5px 18px #0003;cursor:pointer}.mesai-pwa-overlay{position:fixed;inset:0;z-index:99999;background:#0008;display:grid;place-items:center;padding:20px}.mesai-pwa-dialog{max-width:360px;width:100%;background:var(--card,#fff);color:var(--foreground,#111);border-radius:16px;padding:20px;box-shadow:0 12px 40px #0004}.mesai-pwa-dialog h3{margin:0 0 10px;font-size:18px}.mesai-pwa-dialog p{font-size:14px;line-height:1.5}.mesai-pwa-close{display:block;margin:14px 0 0 auto;padding:9px 16px;border:0;border-radius:9px;background:#0f766e;color:white;font-weight:600}";
  (document.head || document.documentElement).appendChild(style);
  function isVisible(el){return !!(el&&el.getClientRects().length&&getComputedStyle(el).visibility!=="hidden");}
  function isLoginScreen(){
    if(!document.body || standalone()) return false;
    const password=[...document.querySelectorAll('input[type="password"]')].some(isVisible);
    if(!password) return false;
    return [...document.querySelectorAll('button,[role="button"],a')].some(el=>{
      const t=(el.textContent||"").replace(/\s+/g," ").trim();
      return t==="Şifremi unuttum"||t==="Giriş yap";
    });
  }
  function showHelp(title, message) {
    const overlay=document.createElement("div"); overlay.className="mesai-pwa-overlay";
    const dialog=document.createElement("section"); dialog.className="mesai-pwa-dialog"; dialog.setAttribute("role","dialog"); dialog.setAttribute("aria-modal","true");
    const h=document.createElement("h3"); h.textContent=title;
    const p=document.createElement("p"); p.textContent=message;
    const close=document.createElement("button"); close.className="mesai-pwa-close"; close.textContent="Tamam"; close.onclick=()=>overlay.remove();
    dialog.append(h,p,close); overlay.appendChild(dialog); overlay.addEventListener("click",e=>{if(e.target===overlay)overlay.remove();}); document.body.appendChild(overlay);
  }
  function mount(){
    const existing=document.getElementById("mesai-pwa-install");
    if(!isLoginScreen() || standalone()){if(existing)existing.remove();return;}
    if(existing) return;
    const btn=document.createElement("button"); btn.id="mesai-pwa-install"; btn.className="mesai-pwa-install"; btn.type="button"; btn.textContent="＋ Uygulamayı Yükle";
    btn.addEventListener("click",async()=>{
      if(isIOS){showHelp("Mesai Takip'i ana ekrana ekle","Safari'de Paylaş simgesine dokun. Açılan menüden 'Ana Ekrana Ekle' seçeneğini seç ve ardından 'Ekle'ye dokun.");return;}
      if(deferredPrompt){deferredPrompt.prompt();const choice=await deferredPrompt.userChoice;deferredPrompt=null;if(choice&&choice.outcome==="accepted"){btn.textContent="Yükleniyor…";btn.style.display="none";}return;}
      showHelp("Uygulamayı yükle","Tarayıcı menüsünü açıp 'Uygulamayı yükle' veya 'Ana ekrana ekle' seçeneğini kullan. Chrome'da adres çubuğundaki yükleme simgesine de dokunabilirsin.");
    });
    document.body.appendChild(btn);
  }
  if ("serviceWorker" in navigator && window.isSecureContext) { navigator.serviceWorker.register("/mesai-reminder-sw.js", {scope:"/"}).catch(error=>console.warn("Mesai Takip service worker registration failed",error)); }
  window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredPrompt=e;mount();});
  window.addEventListener("appinstalled",()=>{deferredPrompt=null;const b=document.getElementById("mesai-pwa-install");if(b)b.remove();});
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount,{once:true});else mount();
  let mountTimer=null;
  const observer=new MutationObserver(()=>{if(mountTimer!==null)return;mountTimer=setTimeout(()=>{mountTimer=null;mount();},150);});
  observer.observe(document.documentElement,{childList:true,subtree:true});
})();
