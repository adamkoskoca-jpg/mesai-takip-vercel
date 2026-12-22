import { createClient } from "https://esm.sh/@neon/neon-js@0.10.3/supabase";

const NEON_AUTH_URL = "https://ep-square-cloud-bh72nr7a.neonauth.c-10.eu-central-1.aws.neon.tech/mesai_takip_test/auth";
const NEON_DATA_API_URL = "https://ep-square-cloud-bh72nr7a.apirest.c-10.eu-central-1.aws.neon.tech/mesai_takip_test/rest/v1";

const neonClient = createClient({
  auth: { url: NEON_AUTH_URL },
  dataApi: { url: NEON_DATA_API_URL }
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
  "/pwa-install.js",
  "/theme-overrides.js"
  // Push reminders and AI assistant are intentionally held back until their
  // Supabase Edge Functions have been ported and deployed to this Neon test branch.
];

try {
  for (const path of modules) await import(path);
} catch (error) {
  console.error("Neon test bootstrap failed:", error);
  const root = document.getElementById("root");
  if (root) {
    root.innerHTML = '<main style="max-width:640px;margin:10vh auto;padding:24px;font:15px system-ui;color:#7f1d1d"><h2>Test sürümü başlatılamadı</h2><p>Neon bağlantısı yüklenirken hata oluştu. Lütfen daha sonra tekrar deneyin.</p></main>';
  }
  window.__NEON_BOOTSTRAP_ERROR__ = String(error?.message || error);
}
