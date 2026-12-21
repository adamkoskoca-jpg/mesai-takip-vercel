(() => {
  if (window.__mesaiAnnouncementsLoaded || !window.supabase?.createClient) return;
  window.__mesaiAnnouncementsLoaded = true;
  const client = window.supabase.createClient(
    "https://dtimfuvwzfuidyggnuxu.supabase.co",
    "sb_publishable_3JRmUu8drzRij8ld9HUB4w_GdMyUide"
  );
  const css = `#mesai-announcement-launcher{position:fixed;right:16px;bottom:18px;z-index:9998;border:0;border-radius:999px;padding:12px 16px;background:#1769e0;color:#fff;font:600 14px system-ui;box-shadow:0 8px 28px #0003}#mesai-announcement-launcher[hidden],#mesai-announcement-panel[hidden]{display:none!important}#mesai-announcement-panel{position:fixed;right:14px;bottom:72px;z-index:9999;width:min(380px,calc(100vw - 28px));max-height:min(70vh,560px);overflow:auto;background:#fff;color:#152238;border:1px solid #d9e1ec;border-radius:16px;box-shadow:0 16px 48px #0003;padding:16px;font:14px system-ui}#mesai-announcement-panel h3{margin:0 0 12px;font-size:17px}#mesai-announcement-panel .mesai-announcement{padding:12px 0;border-top:1px solid #e7edf4}#mesai-announcement-panel .mesai-announcement strong{display:block;margin-bottom:5px}#mesai-announcement-panel .mesai-announcement p{white-space:pre-wrap;line-height:1.5;margin:0 0 6px}#mesai-announcement-panel .mesai-announcement small{color:#64748b}#mesai-announcement-close{float:right;border:0;background:#edf2f7;border-radius:8px;padding:5px 9px}`;
  const style=document.createElement("style");style.textContent=css;document.head.appendChild(style);
  const launcher=document.createElement("button");launcher.id="mesai-announcement-launcher";launcher.hidden=true;
  const panel=document.createElement("section");panel.id="mesai-announcement-panel";panel.hidden=true;
  panel.innerHTML='<button id="mesai-announcement-close" type="button">Kapat</button><h3>Duyurular</h3><div id="mesai-announcement-items"></div>';
  document.body.append(launcher,panel);
  launcher.addEventListener("click",()=>{panel.hidden=!panel.hidden;});
  panel.querySelector("#mesai-announcement-close").addEventListener("click",()=>{panel.hidden=true;});
  const render=rows=>{
    const items=panel.querySelector("#mesai-announcement-items");items.replaceChildren();
    rows.forEach(row=>{
      const article=document.createElement("article");article.className="mesai-announcement";
      const title=document.createElement("strong");title.textContent=row.title;
      const body=document.createElement("p");body.textContent=row.body;
      const date=document.createElement("small");date.textContent=new Date(row.created_at).toLocaleDateString("tr-TR");
      article.append(title,body,date);items.appendChild(article);
    });
    launcher.textContent=rows.length?`Duyurular (${rows.length})`:"Duyurular";
    launcher.hidden=rows.length===0;
    if(!rows.length)panel.hidden=true;
  };
  let lastUser=null;
  const load=async user=>{
    if(!user){lastUser=null;render([]);return;}
    if(lastUser===user.id)return;lastUser=user.id;
    const {data,error}=await client.from("admin_announcements").select("id,title,body,created_at,expires_at,starts_at")
      .eq("is_active",true).lte("starts_at",new Date().toISOString())
      .or(`target_user_id.is.null,target_user_id.eq.${user.id}`)
      .order("created_at",{ascending:false}).limit(20);
    if(error){console.warn("Duyurular yüklenemedi.",error.message);render([]);return;}
    render(data||[]);
  };
  client.auth.getSession().then(({data})=>load(data.session?.user||null)).catch(()=>{});
  client.auth.onAuthStateChange((_event,session)=>{lastUser=null;load(session?.user||null).catch(()=>{});});
})();
