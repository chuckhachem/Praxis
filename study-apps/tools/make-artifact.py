#!/usr/bin/env python3
"""Make a standalone copy of a study app for publishing as a Claude artifact.

Usage: python3 study-apps/tools/make-artifact.py <app-folder> <out.html> "<search description>"

Artifacts run in a sandbox with no service worker and no sibling files, so the
copy drops the offline/manifest links and the "All apps" link, adds the
claude:search description, and follows the viewer's light/dark setting.
The app itself must not use alert/confirm/prompt (blocked in artifacts).
"""
import re, sys

app, out, desc = sys.argv[1], sys.argv[2], sys.argv[3]
s = open(f"study-apps/{app}/index.html", encoding="utf-8").read()
for x in ['<link rel="manifest" href="../manifest.webmanifest">\n',
          '<link rel="apple-touch-icon" href="../assets/apple-touch-icon.png">\n',
          '<script src="../assets/shell.js"></script>\n',
          '  <a href="../index.html">← All apps</a>\n']:
    s = s.replace(x, '')
if 'name="claude:search"' not in s:
    s = re.sub(r'(<title>[^<]*</title>)', lambda m: m.group(1) + '\n<meta name="claude:search" content="' + desc.replace('"', '&quot;') + '">', s, count=1)
m = re.search(r'@media \(prefers-color-scheme:dark\)\{:root\{([^}]*)\}\}', s)
if m:
    s = s.replace(m.group(0), '@media (prefers-color-scheme:dark){:root:not([data-theme=light]){' + m.group(1) + '}}\n:root[data-theme=dark]{' + m.group(1) + '}', 1)
if re.search(r'\b(alert|confirm|prompt)\(', re.sub(r'//.*', '', s)):
    sys.exit("Uses alert/confirm/prompt, which artifacts block. Replace them first.")
if '../' in s:
    sys.exit("Still links to a sibling file (../). Fix before publishing.")
open(out, 'w', encoding='utf-8').write(s)
print(f"Wrote {out} ({len(s):,} bytes)")
