#!/usr/bin/env python3
"""Prepare the payload scripts for the macOS installer package (.pkg).

Usage (from the rustdesk checkout root, after the app bundle is built and signed):
    python3 macpkg.py --src . --app <path/to/App.app> --appname <appname> --out <workdir>

The DMG only copies the app; the menu-bar icon and unattended access need the
LaunchDaemon (service) and LaunchAgent (--server, which also owns the tray icon)
that RustDesk normally installs when the user clicks "Install" in the app.
The .pkg installs both at install time.

The two plists are rendered from RustDesk's own templates in
src/platform/privileges_scripts/ with the same substitutions the client makes at
runtime (correct_app_name() in src/platform/macos.rs), so the client sees them as
its own installation. Anything unexpected fails the build with a clear error
instead of shipping a package that installs a broken service.

Writes:
    <out>/scripts/preinstall, <out>/scripts/postinstall
    <out>/env   (APP_RT=..., BUNDLE_ID=...; sourced by the workflow)
"""
import argparse
import base64
import os
import plistlib
import re
import sys

ORG = "com.carriez"  # RustDesk's ORG; RDGEN does not change it
TEMPLATES = "src/platform/privileges_scripts"


def fail(msg):
    print(f"::error::macpkg: {msg}")
    sys.exit(1)


def runtime_app_name(appname):
    # configBuilder only sets custom "app-name" when it differs from RustDesk,
    # so the client keeps APP_NAME = "RustDesk" in that case.
    return "RustDesk" if appname.strip().upper() == "RUSTDESK" else appname.strip()


def correct_app_name(s, bundle_id, app):
    # Same order as correct_app_name() in src/platform/macos.rs
    s = s.replace("com.carriez.rustdesk", bundle_id)
    s = s.replace("rustdesk", app.lower())
    s = s.replace("RustDesk", app)
    return s


def exists_ci(path):
    """Case-insensitive existence check (the macOS volume is case-insensitive)."""
    parts = os.path.normpath(path).split(os.sep)
    cur = os.sep if path.startswith(os.sep) else ""
    for p in parts:
        if not p:
            continue
        try:
            names = os.listdir(cur or ".")
        except OSError:
            return False
        match = next((n for n in names if n.lower() == p.lower()), None)
        if match is None:
            return False
        cur = os.path.join(cur, match)
    return True


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--src", required=True)
    ap.add_argument("--app", required=True)
    ap.add_argument("--appname", required=True)
    ap.add_argument("--out", required=True)
    a = ap.parse_args()

    app = runtime_app_name(a.appname)
    if not app or "/" in app or "'" in app or '"' in app:
        fail(f"invalid app name {a.appname!r}")

    info_path = os.path.join(a.app, "Contents", "Info.plist")
    if not os.path.isfile(info_path):
        fail(f"{info_path} not found")
    with open(info_path, "rb") as f:
        info = plistlib.load(f)
    bundle_id = info.get("CFBundleIdentifier", "")
    executable = info.get("CFBundleExecutable", "")
    if not bundle_id or not executable:
        fail("Info.plist has no CFBundleIdentifier/CFBundleExecutable")

    rendered = {}
    for name in ("daemon.plist", "agent.plist", "install.scpt"):
        p = os.path.join(a.src, TEMPLATES, name)
        if not os.path.isfile(p):
            fail(f"{p} not found: RustDesk changed how it installs the macOS service, review macpkg.py")
        rendered[name] = correct_app_name(open(p, encoding="utf-8").read(), bundle_id, app)

    full = f"{ORG}.{app}"
    daemon_file = f"/Library/LaunchDaemons/{full}_service.plist"
    agent_file = f"/Library/LaunchAgents/{full}_server.plist"
    prefs_dir = f"Library/Preferences/{full}"

    # The client's own install script must still write the files where we do,
    # otherwise the app would not see this installation as its own.
    for needle in (daemon_file, agent_file, f"/Preferences/{full}/"):
        if needle not in rendered["install.scpt"]:
            fail(f"install.scpt no longer uses {needle}: review macpkg.py")

    app_dir = f"/Applications/{app}.app"
    for name in ("daemon.plist", "agent.plist"):
        try:
            pl = plistlib.loads(rendered[name].encode("utf-8"))
        except Exception as e:  # noqa: BLE001
            fail(f"{name} is not a valid plist after renaming: {e}")
        args = pl.get("ProgramArguments") or []
        if not args or not args[0].startswith(app_dir + "/"):
            fail(f"{name} runs {args[:1]}, expected a binary inside {app_dir}")
        inside = os.path.join(a.app, os.path.relpath(args[0], app_dir))
        if not exists_ci(inside):
            fail(f"{name} runs {args[0]}, which is not in the built app ({inside})")

    daemon_b64 = base64.b64encode(rendered["daemon.plist"].encode("utf-8")).decode()
    agent_b64 = base64.b64encode(rendered["agent.plist"].encode("utf-8")).decode()

    common = f"""APP_NAME='{app}'
APP_DIR='{app_dir}'
DAEMON='{daemon_file}'
AGENT='{agent_file}'
EXE='{executable}'
log() {{ echo "[$APP_NAME pkg] $*"; }}
console_uid() {{ stat -f %u /dev/console 2>/dev/null || echo 0; }}
console_user() {{ stat -f %Su /dev/console 2>/dev/null || echo root; }}
"""

    preinstall = f"""#!/bin/bash
# Stop a previous installation before its files are replaced.
{common}
uid=$(console_uid)
if [ -f "$AGENT" ] && [ "$uid" != "0" ]; then
  launchctl bootout "gui/$uid" "$AGENT" 2>/dev/null || true
fi
if [ -f "$DAEMON" ]; then
  launchctl bootout system "$DAEMON" 2>/dev/null || true
fi
pkill -x "$EXE" 2>/dev/null || true
exit 0
"""

    postinstall = f"""#!/bin/bash
# Install the service (LaunchDaemon) and the agent (LaunchAgent, owns the
# menu-bar icon) the same way the app's "Install" button does.
{common}
if [ ! -d "$APP_DIR" ]; then log "app not found at $APP_DIR"; exit 1; fi
xattr -dr com.apple.quarantine "$APP_DIR" 2>/dev/null || true

write_plist() {{
  printf '%s' "$2" | base64 -D > "$1.tmp" && chown root:wheel "$1.tmp" && chmod 644 "$1.tmp" && mv -f "$1.tmp" "$1"
}}
write_plist "$DAEMON" '{daemon_b64}' || {{ log "could not write $DAEMON"; exit 1; }}
write_plist "$AGENT" '{agent_b64}' || {{ log "could not write $AGENT"; exit 1; }}

uid=$(console_uid)
user=$(console_user)
user_prefs="/Users/$user/{prefs_dir}"
root_prefs="/var/root/{prefs_dir}"

# The agent also runs as root at the login window: give it the user's config
# so the ID is the same before and after login (the app's install script does this).
copy_prefs() {{
  mkdir -p "$root_prefs"
  for f in "$APP_NAME.toml" "${{APP_NAME}}2.toml"; do
    [ -f "$user_prefs/$f" ] && cp -f "$user_prefs/$f" "$root_prefs/"
  done
}}

had_prefs=0
if [ "$uid" != "0" ] && [ -f "$user_prefs/$APP_NAME.toml" ]; then
  copy_prefs
  had_prefs=1
fi

launchctl bootout system "$DAEMON" 2>/dev/null || true
launchctl bootstrap system "$DAEMON" || log "warning: could not start the service ($DAEMON)"

if [ "$uid" = "0" ]; then
  log "nobody is logged in: the agent and the menu-bar icon start at the next login"
  exit 0
fi

launchctl bootout "gui/$uid" "$AGENT" 2>/dev/null || true
launchctl bootstrap "gui/$uid" "$AGENT" || log "warning: could not start the agent for $user ($AGENT)"

if [ "$had_prefs" = "0" ]; then
  # First install: the agent creates the user's config (ID) on start.
  for i in $(seq 1 30); do
    if [ -f "$user_prefs/$APP_NAME.toml" ] && grep -Eq '^(enc_)?id *=' "$user_prefs/$APP_NAME.toml"; then
      copy_prefs
      launchctl kickstart -k "system/$(basename "$DAEMON" .plist)" 2>/dev/null || true
      break
    fi
    sleep 1
  done
fi
log "installed for $user"
exit 0
"""

    scripts = os.path.join(a.out, "scripts")
    os.makedirs(scripts, exist_ok=True)
    for name, body in (("preinstall", preinstall), ("postinstall", postinstall)):
        p = os.path.join(scripts, name)
        with open(p, "w", encoding="utf-8") as f:
            f.write(body)
        os.chmod(p, 0o755)
    with open(os.path.join(a.out, "env"), "w", encoding="utf-8") as f:
        f.write(f"APP_RT='{app}'\nBUNDLE_ID='{bundle_id}'\n")

    print(f"macpkg: app {app}.app, bundle {bundle_id}, daemon {daemon_file}, agent {agent_file}")


if __name__ == "__main__":
    main()
