#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
DIST="$ROOT/dist"
rm -rf "$DIST"
mkdir -p "$DIST"
# Deploy the exact committed application, not a stale upstream snapshot.
cp -a "$ROOT/assets" "$DIST/assets"
for file in index.html admin.html announcements.js ai-assistant.js annual-leave.js calendar-extras.js dashboard-tools.js income-expense.js leave-manager.js mesai-reminder-sw.js overtime-calculator.js pwa-install.js shift-settings.js weekly-reminder.js theme-overrides.js; do
  if [[ -f "$ROOT/$file" ]]; then cp "$ROOT/$file" "$DIST/$file"; fi
done
python3 - "$DIST" <<'PY'
from pathlib import Path
import json, struct, sys, zlib
out = Path(sys.argv[1])
manifest = {
  "id": "/", "name": "Mesai Takip", "short_name": "Mesai Takip",
  "description": "Vardiya, mesai, izin ve yemek takibi",
  "start_url": "/", "scope": "/", "display": "standalone",
  "orientation": "portrait", "background_color": "#ffffff",
  "theme_color": "#174ea6",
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
for required in ("/assets/index-manual-payroll.js", "/income-expense.js", "/overtime-calculator.js"):
    if required not in html: raise SystemExit(f"index.html is missing required app reference: {required}")
    target=out/required.lstrip("/")
    if not target.is_file(): raise SystemExit(f"Required deployed file is missing: {target}")
print(f"Prepared static dist with {sum(1 for p in out.rglob('*') if p.is_file())} files.")
PY

# SEO dosyaları
printf 'User-agent: *\nAllow: /\n\nSitemap: https://mesaitakip.net.tr/sitemap.xml\n' > "$DIST/robots.txt"
printf '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>https://mesaitakip.net.tr/</loc></url></urlset>\n' > "$DIST/sitemap.xml"
printf '/admin*\n  X-Robots-Tag: noindex, nofollow\n' > "$DIST/_headers"
