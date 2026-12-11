#!/usr/bin/env python3
"""NextCore remote branding for stock RustDesk (desktop).

Adds flutter/lib/nextcore/remote_branding.dart (fetches the company's
branding from the RMM, keyed by the nc-company option written with
`rustdesk --option nc-company <uuid>`), starts it in the main window and in
the connection window, and shows a card on the home page. The connection
window header is handled by supportName.py (NC_REMOTE_BRANDING=Y).

Env: NC_BRANDING_URL (required, https). Anchors on code; fails the build if
an anchor is not found. Written for RDGEN (nextcoreti/rdgen).
"""
import os
import re
import sys

root = sys.argv[1] if len(sys.argv) > 1 else "."
lib = os.path.join(root, "flutter", "lib")
IMPORT = "import 'package:flutter_hbb/nextcore/remote_branding.dart';\n"


def fail(msg):
    print(f"::error::{msg} - review the remote branding step")
    sys.exit(1)


def patch(rel, pairs):
    path = os.path.join(lib, rel)
    if not os.path.isfile(path):
        fail(f"{rel} not found")
    s = open(path, encoding="utf-8").read()
    if IMPORT in s:
        fail(f"{rel} already patched")
    for old, new, count in pairs:
        if s.count(old) != count:
            fail(f"{rel}: anchor found {s.count(old)} times, expected {count}: {old.strip()[:60]!r}")
        s = s.replace(old, new)
    anchor = "import 'package:flutter/material.dart';\n"
    if s.count(anchor) != 1:
        fail(f"{rel}: material import not found")
    s = s.replace(anchor, anchor + IMPORT)
    open(path, "w", encoding="utf-8").write(s)
    print(f"patched {rel}")


DART = r"""// NextCore remote branding (added by RDGEN, .github/patches/remoteBranding.py).
//
// The RMM writes the customer's company UUID with
//   rustdesk --option nc-company <uuid>
// This file fetches that company's branding (support name, logo, contacts)
// from the RMM, caches it per user and exposes it to the home page card and
// the connection window header. Any error keeps the last cached branding and
// never blocks the app.
import 'dart:async';
import 'dart:convert';
import 'dart:io';
import 'dart:typed_data';

import 'package:flutter/material.dart';
import 'package:flutter_hbb/models/platform_model.dart';
import 'package:http/http.dart' as http;
import 'package:path/path.dart' as p;
import 'package:path_provider/path_provider.dart';
import 'package:url_launcher/url_launcher.dart';

// Filled in by RDGEN at build time; the nc-branding-url option overrides it.
const String kNcBrandingDefaultUrl = '';
const String kNcOptionCompany = 'nc-company';
const String kNcOptionBrandingUrl = 'nc-branding-url';
const int kNcLogoMaxBytes = 512 * 1024;
const Duration kNcSyncInterval = Duration(minutes: 10);

final RegExp _uuidRe = RegExp(
    r'^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$');

class NcBranding {
  final String revision;
  final String supportName;
  final String phone;
  final String email;
  final String website;
  final Uint8List? logo;

  const NcBranding({
    required this.revision,
    this.supportName = '',
    this.phone = '',
    this.email = '',
    this.website = '',
    this.logo,
  });

  bool get isEmpty =>
      supportName.isEmpty &&
      phone.isEmpty &&
      email.isEmpty &&
      website.isEmpty &&
      logo == null;

  static String _s(dynamic v, int max) {
    final s = (v is String ? v : '').trim();
    return s.length > max ? s.substring(0, max) : s;
  }

  factory NcBranding.fromJson(Map<String, dynamic> j, Uint8List? logo) {
    final site = _s(j['website'], 200);
    return NcBranding(
      revision: _s(j['revision'], 64),
      supportName: _s(j['support_name'], 60),
      phone: _s(j['phone'], 40),
      email: _s(j['email'], 120),
      website: site.startsWith('https://') || site.startsWith('http://')
          ? site
          : '',
      logo: logo,
    );
  }
}

class NcRemoteBranding {
  static final ValueNotifier<NcBranding?> current = ValueNotifier(null);
  static bool _started = false;
  static bool _syncing = false;

  static void start() {
    if (_started) return;
    _started = true;
    () async {
      try {
        await _loadCache();
      } catch (e) {
        debugPrint('nc branding cache: $e');
      }
      await _sync();
      Timer.periodic(kNcSyncInterval, (_) => _sync());
    }();
  }

  static Future<Directory> _dir() async {
    final base = await getApplicationSupportDirectory();
    final d = Directory(p.join(base.path, 'nc_branding'));
    if (!await d.exists()) await d.create(recursive: true);
    return d;
  }

  static Future<void> _loadCache() async {
    final d = await _dir();
    final f = File(p.join(d.path, 'branding.json'));
    if (!await f.exists()) return;
    final j = jsonDecode(await f.readAsString());
    if (j is! Map<String, dynamic>) return;
    final lf = File(p.join(d.path, 'logo.png'));
    final logo = await lf.exists() ? await lf.readAsBytes() : null;
    current.value = NcBranding.fromJson(j, logo);
  }

  static Future<void> _clear() async {
    final d = await _dir();
    for (final n in ['branding.json', 'logo.png']) {
      final f = File(p.join(d.path, n));
      if (await f.exists()) await f.delete();
    }
    current.value = null;
  }

  static bool _isPng(Uint8List b) =>
      b.length > 8 &&
      b[0] == 0x89 &&
      b[1] == 0x50 &&
      b[2] == 0x4E &&
      b[3] == 0x47;

  static Future<void> _sync() async {
    if (_syncing) return;
    _syncing = true;
    try {
      final company = (await bind.mainGetOption(key: kNcOptionCompany)).trim();
      if (!_uuidRe.hasMatch(company)) {
        if (current.value != null) await _clear();
        return;
      }
      var base = (await bind.mainGetOption(key: kNcOptionBrandingUrl)).trim();
      if (base.isEmpty) base = kNcBrandingDefaultUrl;
      final baseUri = Uri.tryParse(base);
      if (baseUri == null || baseUri.scheme != 'https') return;
      final id = (await bind.mainGetMyId()).replaceAll(RegExp(r'\D'), '');
      final uri = baseUri.replace(queryParameters: {
        ...baseUri.queryParameters,
        'company': company,
        if (id.isNotEmpty) 'id': id,
      });
      final res = await http.get(uri).timeout(const Duration(seconds: 10));
      if (res.statusCode == 404) {
        await _clear();
        return;
      }
      if (res.statusCode != 200) return;
      final j = jsonDecode(utf8.decode(res.bodyBytes));
      if (j is! Map<String, dynamic>) return;
      final revision = NcBranding._s(j['revision'], 64);
      if (revision.isNotEmpty && revision == current.value?.revision) return;

      Uint8List? logo;
      final logoUri = Uri.tryParse(NcBranding._s(j['logo_url'], 500));
      if (logoUri != null && logoUri.scheme == 'https') {
        final lr = await http.get(logoUri).timeout(const Duration(seconds: 15));
        if (lr.statusCode == 200 &&
            lr.bodyBytes.length <= kNcLogoMaxBytes &&
            _isPng(lr.bodyBytes)) {
          logo = lr.bodyBytes;
        }
      }
      final d = await _dir();
      final lf = File(p.join(d.path, 'logo.png'));
      if (logo != null) {
        await lf.writeAsBytes(logo, flush: true);
      } else if (await lf.exists()) {
        await lf.delete();
      }
      await File(p.join(d.path, 'branding.json'))
          .writeAsString(jsonEncode(j), flush: true);
      current.value = NcBranding.fromJson(j, logo);
    } catch (e) {
      debugPrint('nc branding sync: $e');
    } finally {
      _syncing = false;
    }
  }
}

/// Home page card: logo, support name and contacts from the RMM.
class NcBrandingCard extends StatelessWidget {
  const NcBrandingCard({Key? key}) : super(key: key);

  Widget _link(String text, Uri? uri) {
    final t = Text(text,
        style: TextStyle(
            fontSize: 13,
            decoration: uri != null ? TextDecoration.underline : null),
        overflow: TextOverflow.ellipsis);
    if (uri == null) return t;
    return InkWell(onTap: () => launchUrl(uri), child: t);
  }

  @override
  Widget build(BuildContext context) {
    return ValueListenableBuilder<NcBranding?>(
      valueListenable: NcRemoteBranding.current,
      builder: (context, b, _) {
        if (b == null || b.isEmpty) return const SizedBox.shrink();
        return Container(
          margin: const EdgeInsets.fromLTRB(20, 8, 20, 4),
          padding: const EdgeInsets.all(12),
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(10),
            border: Border.all(color: Theme.of(context).dividerColor),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              if (b.logo != null)
                Center(
                  child: ConstrainedBox(
                    constraints:
                        const BoxConstraints(maxHeight: 56, maxWidth: 220),
                    child: Image.memory(b.logo!, fit: BoxFit.contain),
                  ),
                ).marginOnlyBottom(8),
              if (b.supportName.isNotEmpty)
                Text(b.supportName,
                    style: const TextStyle(
                        fontSize: 15, fontWeight: FontWeight.bold),
                    overflow: TextOverflow.ellipsis),
              if (b.phone.isNotEmpty)
                _link(b.phone, Uri.tryParse(
                    'tel:${b.phone.replaceAll(RegExp(r'[^0-9+]'), '')}')),
              if (b.email.isNotEmpty)
                _link(b.email, Uri.tryParse('mailto:${b.email}')),
              if (b.website.isNotEmpty)
                _link(b.website, Uri.tryParse(b.website)),
            ],
          ),
        );
      },
    );
  }
}

extension _NcMargin on Widget {
  Widget marginOnlyBottom(double v) =>
      Padding(padding: EdgeInsets.only(bottom: v), child: this);
}

/// Connection window header: support name (from the RMM, else the name
/// compiled by RDGEN) in the big line, the technician below.
class NcSupportHeader extends StatelessWidget {
  final String clientName;
  final String fallbackSupportName;
  const NcSupportHeader(
      {Key? key, required this.clientName, this.fallbackSupportName = ''})
      : super(key: key);

  @override
  Widget build(BuildContext context) {
    return ValueListenableBuilder<NcBranding?>(
      valueListenable: NcRemoteBranding.current,
      builder: (context, b, _) {
        final remote = b?.supportName ?? '';
        final name = remote.isNotEmpty ? remote : fallbackSupportName;
        if (name.isEmpty) {
          return FittedBox(
              child: Text(
            clientName,
            style: const TextStyle(
              color: Colors.white,
              fontWeight: FontWeight.bold,
              fontSize: 20,
              overflow: TextOverflow.ellipsis,
            ),
            maxLines: 1,
          ));
        }
        return Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          mainAxisSize: MainAxisSize.min,
          children: [
            Text(name,
                style: const TextStyle(
                    color: Colors.white,
                    fontWeight: FontWeight.bold,
                    fontSize: 18),
                maxLines: 1,
                overflow: TextOverflow.ellipsis),
            Text(clientName,
                style: const TextStyle(color: Colors.white, fontSize: 13),
                maxLines: 1,
                overflow: TextOverflow.ellipsis),
          ],
        );
      },
    );
  }
}
"""


url = os.environ.get("NC_BRANDING_URL", "").strip()
if not re.fullmatch(r"https://[A-Za-z0-9.-]+(:[0-9]+)?(/[A-Za-z0-9._~/-]*)?", url):
    fail("NC_BRANDING_URL must be an https URL")

dart = DART.replace("const String kNcBrandingDefaultUrl = '';",
                    "const String kNcBrandingDefaultUrl = '%s';" % url)
if url not in dart:
    fail("kNcBrandingDefaultUrl placeholder not found")
os.makedirs(os.path.join(lib, "nextcore"), exist_ok=True)
open(os.path.join(lib, "nextcore", "remote_branding.dart"), "w", encoding="utf-8").write(dart)
print("added flutter/lib/nextcore/remote_branding.dart")

patch("main.dart", [
    ("  gFFI.userModel.refreshCurrentUser();\n  runApp(App());",
     "  gFFI.userModel.refreshCurrentUser();\n  NcRemoteBranding.start();\n  runApp(App());", 2),
    ("  await initEnv(kAppTypeConnectionManager);\n",
     "  await initEnv(kAppTypeConnectionManager);\n  NcRemoteBranding.start();\n", 1),
])
patch(os.path.join("desktop", "pages", "desktop_home_page.dart"), [
    ("      Align(\n        alignment: Alignment.center,\n        child: loadLogo(),\n      ),\n",
     "      Align(\n        alignment: Alignment.center,\n        child: loadLogo(),\n      ),\n      const NcBrandingCard(),\n", 1),
])
print(f"remote branding from {url}")
