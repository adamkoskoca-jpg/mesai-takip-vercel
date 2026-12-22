import { createClient } from "https://esm.sh/@neon/neon-js@0.10.3/supabase";

const NEON_AUTH_URL = "https://ep-square-cloud-bh72nr7a.neonauth.c-10.eu-central-1.aws.neon.tech/mesai_takip_test/auth";
const NEON_DATA_API_URL = "https://ep-square-cloud-bh72nr7a.apirest.c-10.eu-central-1.aws.neon.tech/mesai_takip_test/rest/v1";

const neonClient = createClient({
  auth: { url: NEON_AUTH_URL },
  dataApi: { url: NEON_DATA_API_URL }
});

// Existing app rows retain their original Supabase UUIDs. The JWT subject remains
// the new Neon Auth UUID; this read-only RPC exposes the mapped legacy UUID only
// to the authenticated owner so existing user_id filters continue to match.
const legacyIdCache = new Map();
async function mapLegacySession(session) {
  if (!session?.user || !session.access_token) return session;
  const subject = session.user.id;
  if (legacyIdCache.has(subject)) {
    return { ...session, user: { ...session.user, id: legacyIdCache.get(subject) } };
  }
  try {
    const response = await fetch(NEON_DATA_API_URL + "/rpc/current_legacy_user_id", {
      method: "POST",
      headers: {
        "Authorization": "Bearer " + session.access_token,
        "Content-Type": "application/json"
      },
      body: "{}"
    });
    if (!response.ok) throw new Error("Legacy user mapping HTTP " + response.status);
    const legacyId = await response.json();
    if (typeof legacyId !== "string" || !legacyId) throw new Error("Legacy user mapping returned no UUID");
    legacyIdCache.set(subject, legacyId);
    return { ...session, user: { ...session.user, id: legacyId } };
  } catch (error) {
    console.error("Neon legacy user mapping failed:", error);
    return session;
  }
}

const originalGetSession = neonClient.auth.getSession.bind(neonClient.auth);
const originalOnAuthStateChange = neonClient.auth.onAuthStateChange.bind(neonClient.auth);
neonClient.auth.getSession = async (...args) => {
  const result = await originalGetSession(...args);
  if (result?.data?.session) {
    return { ...result, data: { ...result.data, session: await mapLegacySession(result.data.session) } };
  }
  return result;
};
neonClient.auth.onAuthStateChange = callback => originalOnAuthStateChange((event, session) => {
  mapLegacySession(session).then(mapped => callback(event, mapped));
});

// Existing compiled UI and extension modules expect the Supabase client shape.
// Neon’s official Supabase-compatible adapter preserves that API while using
// Neon Auth sessions and Neon Data API requests.
window.__NEON_CLIENT__ = neonClient;
window.supabase = {
  createClient: () => neonClient
};

const modules = [
  "/assets/index-manual-payroll.js",
  "/shift-settings.js",
  "/dashboard-tools.js",
  "/calendar-extras.js",
  "/annual-leave.js",
  "/leave-manager.js",
  "/overtime-calculator.js",
  "/income-expense.js",
  "/ai-assistant.js",
  "/theme-overrides.js"
];

// Load each extension independently. A failure in one optional panel must not
// prevent the remaining navigation buttons and tools from loading.
window.__MESAI_MODULE_ERRORS__ = [];
for (const path of modules) {
  try {
    await import(path);
    console.info("[Mesai Takip] Modül yüklendi:", path);
  } catch (error) {
    window.__MESAI_MODULE_ERRORS__.push({ path, message: String(error?.message || error) });
    console.error("[Mesai Takip] Modül yüklenemedi:", path, error);
  }
}

// Custom install CTA intentionally stays disabled; browsers can still offer
// their native home-screen installation flow. Legacy push reminders are not
// loaded until their backend is ported to Neon.
