(() => {
  "use strict";
  const cache = new Map();
  const profile = () => window.BackendAPI?.getProfile?.()?.userId ||
    (JSON.parse(localStorage.getItem("routineUserProfile") || "null") || {}).userId;
  const user = () => { try { return profile(); } catch { return null; } };
  const key = id => "nu-content-calendar:" + user() + ":" + id;
  function cached(id) {
    if (cache.has(key(id))) return cache.get(key(id));
    try { return JSON.parse(localStorage.getItem(key(id)) || "null"); } catch { return null; }
  }
  async function open(id) {
    const userId=user();
    if (!userId) return cached(id);
    const response=await fetch("/api/content-calendar/open", {
      method:"POST", credentials:"same-origin", headers:{"Content-Type":"application/json"},
      body:JSON.stringify({userId,id})
    });
    if (!response.ok) throw new Error("No se pudo sincronizar el contenido.");
    const state=await response.json();
    if (user()!==userId) return null;
    cache.set(key(id),state);
    try { localStorage.setItem(key(id),JSON.stringify(state)); } catch {}
    window.dispatchEvent(new CustomEvent("nu-content-calendar-updated",{detail:{id,state}}));
    return state;
  }
  async function noticeOpened(receipt) {
    const userId=user();
    if (!userId || !receipt) return;
    const response=await fetch("/api/content-calendar/notice-opened", {
      method:"POST", credentials:"same-origin", headers:{"Content-Type":"application/json"},
      body:JSON.stringify({userId,receipt}), keepalive:true
    });
    if (!response.ok) throw new Error("No se pudo registrar la apertura.");
  }
  function allowed(id, day, total) {
    const s=cached(id);
    return Number.isInteger(day) && day>=1 && day<=total && (s ? s.allAvailable || day<=s.day : day===1);
  }
  let processing=false, observer=null;
  async function route() {
    if (!location.hash.startsWith("#nu-content=") || processing) return;
    if (!user() || !window.NuProductContent || document.documentElement.classList.contains("nu-onboarding-pending") ||
        document.body.classList.contains("onboarding-open") || document.getElementById("onboardingOverlay") ||
        document.getElementById("installationGate") || document.getElementById("appSplash") ||
        document.getElementById("app")?.inert) return;
    let data;
    try { data=JSON.parse(decodeURIComponent(location.hash.slice(12))); } catch { return; }
    if (!data || typeof data.id!=="string" || !Number.isInteger(data.day)) return;
    processing=true;
    try {
      const state=await open(data.id);
      if (!state || !allowed(data.id,data.day,state.total)) return;
      if (window.NuProductContent.openContent(data.id,data.day)) {
        await noticeOpened(data.receipt).catch(console.warn);
        history.replaceState(history.state,"",location.pathname+location.search);
      }
    } catch(error) { console.warn(error); }
    finally { processing=false; }
  }
  function schedule() { route().catch(console.warn); }
  window.NuContentCalendar={open,cached,allowed};
  for (const event of ["hashchange","pageshow","routine-profile-updated","backend-state-updated"])
    window.addEventListener(event,schedule);
  function init() {
    schedule();
    observer=new MutationObserver(() => {
      if (!location.hash.startsWith("#nu-content=")) { observer.disconnect(); observer=null; return; }
      schedule();
    });
    observer.observe(document.documentElement,{attributes:true,subtree:true,attributeFilter:["class","inert","hidden"],childList:true});
  }
  if (document.readyState==="loading") document.addEventListener("DOMContentLoaded",init,{once:true}); else init();
})();
