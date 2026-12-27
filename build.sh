#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
DIST="$ROOT/dist"
if ! command -v node >/dev/null 2>&1; then echo "Node.js is required to run schedule tests." >&2; exit 1; fi
node "$ROOT/tests/schedule-engine.test.js"
for script in schedule-engine.js annual-leave.js leave-manager.js overtime-calculator.js income-expense.js leave-management.js app-navigation.js ai-assistant.js theme-overrides.js weekly-reminder.js; do
  node --check "$ROOT/$script"
done
rm -rf "$DIST"
mkdir -p "$DIST"
# Deploy the exact committed application, not a stale upstream snapshot.
cp -a "$ROOT/assets" "$DIST/assets"
for file in index.html admin.html robots.txt sitemap.xml announcements.js ai-assistant.js annual-leave.js app-shell.js assistant-dashboard.js backup-dashboard.js calendar-extras.js csv-export.js dashboard-tools.js finance-dashboard.js home-dashboard.js income-expense.js leave-management.js app-navigation.js leave-manager.js mesai-reminder-sw.js overtime-calculator.js pwa-install.js notification-dashboard.js report-dashboard.js shift-dashboard.js shift-settings.js schedule-engine.js weekly-reminder.js theme-overrides.js; do
  if [[ -f "$ROOT/$file" ]]; then cp "$ROOT/$file" "$DIST/$file"; fi
done
python3 - "$DIST" <<'PY'
from pathlib import Path
import json, re, struct, sys, zlib
out = Path(sys.argv[1])
manifest = {
  "id": "/", "name": "Mesai Takip", "short_name": "Mesai Takip",
  "description": "Vardiya, mesai, izin ve yemek takibi",
  "start_url": "/", "scope": "/", "display": "standalone",
  "orientation": "portrait", "background_color": "#ffffff",
  "theme_color": "#183b5b",
  "icons": [
    {"src": "/icons/icon-192.png", "sizes": "192x192", "type": "image/png", "purpose": "any maskable"},
    {"src": "/icons/icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any maskable"}
  ]
}
(out / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
def png_icon(size):
    rows=[]; cx=cy=size/2; radius=size*.34
    for y in range(size):
        row=bytearray([0])
        for x in range(size):
            dx=x-cx; dy=y-cy; dist=(dx*dx+dy*dy)**.5
            col=(24,59,91,255) if dist <= radius else (255,255,255,0)
            if abs(dist-size*.235)<size*.022 or (abs(dx)<size*.022 and -size*.02<dy<size*.17) or (abs(dy)<size*.022 and -size*.02<dx<size*.17):
                col=(255,255,255,255)
            row.extend(col)
        rows.append(bytes(row))
    def chunk(t,d): return struct.pack(">I",len(d))+t+d+struct.pack(">I",zlib.crc32(t+d)&0xffffffff)
    raw=b"".join(rows)
    return bytes([137,80,78,71,13,10,26,10])+chunk(b"IHDR",struct.pack(">2I5B",size,size,8,6,0,0,0))+chunk(b"IDAT",zlib.compress(raw,9))+chunk(b"IEND",b"")
icons=out/"icons"; icons.mkdir(exist_ok=True)
for n in (192,512): (icons/f"icon-{n}.png").write_bytes(png_icon(n))
# Fail the build if the selected application bundle or any loaded script is absent.
html=(out/"index.html").read_text(encoding="utf-8")
for required in ("/assets/index-manual-payroll.js", "/income-expense.js", "/leave-management.js", "/overtime-calculator.js", "/schedule-engine.js"):
    if required not in html: raise SystemExit(f"index.html is missing required app reference: {required}")
    target=out/required.lstrip("/")
    if not target.is_file(): raise SystemExit(f"Required deployed file is missing: {target}")
# Every local script referenced by the HTML must exist in the final deployment.
for src in re.findall(r'<script[^>]+src="([^"]+)', html):
    if src.startswith("/"):
        target=out/src.split("?", 1)[0].lstrip("/")
        if not (out/target).is_file(): raise SystemExit(f"Referenced local script is missing: {target}")
print(f"Prepared static dist with {sum(1 for p in out.rglob('*') if p.is_file())} files.")
PY
