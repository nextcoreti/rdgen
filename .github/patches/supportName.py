#!/usr/bin/env python3
"""Connection window header for stock RustDesk (desktop): show the support
company name in the big line and the technician's name smaller below it, and
make the header gradient follow the accent color.

Env: SUPPORT_NAME (required), THEME_ACCENT (optional, #RRGGBB).
Anchors on the code itself (flutter/lib/desktop/pages/server_page.dart) and
fails the build if it is not found. Written for RDGEN (nextcoreti/rdgen).
"""
import os
import re
import sys

root = sys.argv[1] if len(sys.argv) > 1 else "."
path = os.path.join(root, "flutter/lib/desktop/pages/server_page.dart")


def fail(msg):
    print(f"::error::{msg}")
    sys.exit(1)


def dart_str(v):
    v = re.sub(r"[\x00-\x1f\\$]", "", v).replace("'", "’").strip()
    return v[:40]


name = dart_str(os.environ.get("SUPPORT_NAME", ""))
if not name:
    print("SUPPORT_NAME empty; nothing to do")
    sys.exit(0)

if not os.path.isfile(path):
    fail(f"{path} not found - review the support name step")
s = open(path, encoding="utf-8").read()

old = re.compile(
    r"""(?P<i>[ \t]*)FittedBox\(\s*child:\s*Text\(\s*client\.name,\s*style:\s*TextStyle\(\s*color:\s*Colors\.white,\s*fontWeight:\s*FontWeight\.bold,\s*fontSize:\s*20,\s*overflow:\s*TextOverflow\.ellipsis,\s*\),\s*maxLines:\s*1,\s*\)\),""")
m = list(old.finditer(s))
if len(m) != 1:
    fail(f"connection window header (client.name) found {len(m)} times in server_page.dart - review the support name step")
i = m[0].group("i")
new = (
    f"{i}Text(\n"
    f"{i}  '{name}',\n"
    f"{i}  style: TextStyle(\n"
    f"{i}    color: Colors.white,\n"
    f"{i}    fontWeight: FontWeight.bold,\n"
    f"{i}    fontSize: 18,\n"
    f"{i}  ),\n"
    f"{i}  maxLines: 1,\n"
    f"{i}  overflow: TextOverflow.ellipsis,\n"
    f"{i}),\n"
    f"{i}Text(\n"
    f"{i}  client.name,\n"
    f"{i}  style: TextStyle(color: Colors.white, fontSize: 13),\n"
    f"{i}  maxLines: 1,\n"
    f"{i}  overflow: TextOverflow.ellipsis,\n"
    f"{i}),"
)
s = s[: m[0].start()] + new + s[m[0].end():]
print(f"support name in connection window: {name}")

accent = os.environ.get("THEME_ACCENT", "").lstrip("#")
if re.fullmatch(r"[0-9a-fA-F]{6}", accent):
    r, g, b = (int(accent[k:k + 2], 16) for k in (0, 2, 4))
    light = "".join(f"{round(c + (255 - c) * 0.35):02X}" for c in (r, g, b))
    grad = re.compile(r"Color\(0xff00bfe1\),(\s*)Color\(0xff0071ff\),")
    if len(grad.findall(s)) != 1:
        fail("connection window header gradient not found in server_page.dart - review the support name step")
    s = grad.sub(lambda g: f"Color(0xFF{light}),{g.group(1)}Color(0xFF{accent.upper()}),", s)
    print(f"connection window header gradient: #{light} -> #{accent.upper()}")

open(path, "w", encoding="utf-8").write(s)
