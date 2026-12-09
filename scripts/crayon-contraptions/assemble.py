# SPDX-License-Identifier: GPL-3.0-only
"""Materialize verified Crayon assets and narrow browser-host seams, without network."""
from base64 import b64encode
from hashlib import sha256
from io import BytesIO
import gzip
import json
from pathlib import Path
import re
import tarfile

ROOT = Path(__file__).resolve().parents[2]
SCRIPTS = Path(__file__).parent
VENDOR = ROOT / "vendor/crayon-contraptions"
PUBLIC = ROOT / "public/crayon-contraptions"
OUT = PUBLIC / "runtime"
MANIFEST = json.loads((VENDOR / "manifest.json").read_text())

def digest(b):
    return sha256(b).hexdigest()

def joined(key):
    d = MANIFEST[key]
    whole = VENDOR / (key + ".tar.gz")
    if whole.exists():
        b = whole.read_bytes()
    else:
        chunks = [(VENDOR / n).read_bytes() for n, h in d["parts"]]
        assert all(digest(v) == p[1] for v, p in zip(chunks, d["parts"]))
        b = b"".join(chunks)
    assert len(b) == d["bytes"] and digest(b) == d["sha256"]
    return b

def material(b, prefix):
    out = {}
    with tarfile.open(fileobj=BytesIO(b), mode="r:gz") as tf:
        for member in tf.getmembers():
            if member.isdir():
                continue
            assert member.name.startswith(prefix) and member.isfile() and ".." not in Path(member.name).parts
            out[member.name[len(prefix):]] = tf.extractfile(member).read()
    return out

def once(s, a, b):
    assert s.count(a) == 1, (a[:85], s.count(a))
    return s.replace(a, b)

def put(path, b):
    path.parent.mkdir(parents=True, exist_ok=True)
    if not path.exists() or path.read_bytes() != b:
        path.write_bytes(b)

up_bytes, font_bytes = joined("upstream"), joined("fonts")
up, fonts = material(up_bytes, "crayon-upstream/"), material(font_bytes, "./")
for name, h in MANIFEST["unchanged"].items():
    assert digest(up[name]) == h
assert b"MIT License" in up["LICENSE"]
assert b"Planck.js v1.4.2" in up["vendor/planck-1.4.2.js"]
for name in ("cabinsketch-OFL.txt", "patrickhand-OFL.txt"):
    assert b"SIL OPEN FONT LICENSE" in fonts[name]
    put(PUBLIC / name, fonts[name])
put(PUBLIC / "LICENSE.txt", up["LICENSE"])
planck_license = up["vendor/planck-1.4.2.js"].decode().split('"use strict";/**', 1)[1].split("*/", 1)[0]
put(PUBLIC / "PLANCK-LICENSE.txt", (planck_license.strip("\n") + "\n").encode())

# Source campaign identity and its mapping to numbered Playgarden boards.
raw_levels = up["js/levels.js"].decode()
levels = json.loads(re.search(r"CC\.LEVELS = (\[.*\]);", raw_levels).group(1))
worlds = json.loads(re.search(r"CC\.WORLDS = (\[.*\]);", raw_levels).group(1))
ids = [l["id"] for l in levels]
assert len(set(ids)) == len(ids) == 100 and all(re.fullmatch(r"[A-Za-z0-9-]+", i) for i in ids)
assert [l["n"] for l in levels] == list(range(1, 101))
assert [l["world"] for l in levels] == [i // 10 for i in range(100)]
assert len(worlds) == sum(bool(l.get("bossLevel")) for l in levels) == 10
assert sum(bool(l.get("live")) for l in levels) == 23
registry = ROOT / "src/games/crayonLevelIds.ts"
assert json.loads(re.search(r"CRAYON_LEVEL_IDS = (\[.*\]) as const;", registry.read_text(), re.S).group(1)) == ids

html = up["index.html"].decode()
html = re.sub(r'^<title>Crayon Contraptions</title>\s*<link.*?\n<style>', '<link rel="stylesheet" href="fonts.css">\n<style>', html, count=1, flags=re.S)
html = once(html, '<div class="app" id="app">', '</head>\n<body>\n<div class="app" id="app">')
html = once(html, '<script src="https://cdn.jsdelivr.net/npm/planck@1.4.2/dist/planck.min.js"></script>',
    '<script src="frame-bridge.js"></script>\n<script src="vendor/planck-1.4.2.js"></script>')
head = """<!doctype html>
<html lang="en"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src data:; font-src data:; connect-src 'none'; base-uri 'none'; form-action 'none'; object-src 'none'">
<title>Crayon Contraptions</title>
<style>:root{padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}[hidden]{display:none!important}img{max-width:100%}.overlay{align-items:safe center}</style>
"""
assert 'src="http' not in html and 'href="http' not in html
put(OUT / "index.html", (head + html + "\n</body></html>\n").encode())
font_css = fonts["upstream.css"].decode()
for f, url in json.loads(fonts["cdn-files.json"]):
    assert fonts[f].startswith(b"wOF2")
    font_css = once(font_css, url, "data:font/woff2;base64," + b64encode(fonts[f]).decode())
assert "http" not in font_css
put(OUT / "fonts.css", font_css.encode())
for name in ("js/sim.js", "js/levels.js", "js/crayon.js", "js/draw.js", "vendor/planck-1.4.2.js"):
    put(OUT / name, up[name])

audio = up["js/audio.js"].decode()
audio = once(audio, "noiseBuf = null, muted = false;", "noiseBuf = null, muted = false, hostSilenced = false;")
audio = once(audio, "master.gain.value = muted ? 0 : 0.7;", "master.gain.value = muted || hostSilenced ? 0 : 0.7;")
audio = once(audio, "master.gain.setTargetAtTime(muted ? 0 : 0.7", "master.gain.setTargetAtTime(muted || hostSilenced ? 0 : 0.7")
audio = once(audio, "    /* Continuous crayon-on-paper scratch", """    setHostSilenced(on) {
      hostSilenced = on === true;
      if (master) master.gain.setTargetAtTime(muted || hostSilenced ? 0 : 0.7, now(), 0.02);
    },
    /* Continuous crayon-on-paper scratch""")
put(OUT / "js/audio.js", audio.encode())

app = up["js/app.js"].decode()
app = once(app, "  const CC = window.CC;", "  const CC = window.CC, pg = window.PGCrayon;")
start = app.index("  const store = {")
end = app.index("  const st = {", start)
app = app[:start] + """  const store = {
    get(k, d) { return pg.get(k, d); },
    set(k, v) {
      pg.put(k, v);
      if (k === 'cc-strokes') pg.send('draft', { level: st.li, strokes: v[st.level.id] || [] });
      else if (k === 'cc-muted') pg.send('mute', { value: !!v });
      else if (/^cc-seen-world-[0-9]$/.test(k)) pg.send('seen', { world: Number(k.slice(-1)) });
    }
  };

""" + app[end:]
app = app.replace("performance.now()", "clock()")
app = once(app, "last = clock(), toastTimer", "last = 0, toastTimer")
app = once(app, "    st.li = Math.max(0, Math.min(LEVELS.length - 1, i));", """    const next = Math.max(0, Math.min(LEVELS.length - 1, i));
    if (booted && next !== st.li) { pg.send('navigate', { level: next }); return; }
    st.li = next;""")
app = once(app, "    const lastLevel = st.li === LEVELS.length - 1;", """    pg.send('complete', { level: st.li, stars });
    const lastLevel = st.li === LEVELS.length - 1;""")
app = once(app, "  function frame(now) {\n    if (st.frozen) { requestAnimationFrame(frame); return; }  // a recorder is driving the clock",
    "  function frame(wall) {\n    if (hostPaused || disposed) return;\n    const now = wall - pausedFor;")
assert app.count("    requestAnimationFrame(frame);") == 2
app = app.replace("    requestAnimationFrame(frame);", "    if (!hostPaused) frameId = requestAnimationFrame(frame);")
app = once(app, "  window.addEventListener('keydown', ev => {", "  window.addEventListener('keydown', ev => {\n    if (hostPaused) return;")
app = app[:app.index("  try { if (window.claude")]
app += (SCRIPTS / "app-lifecycle.js").read_text() + "\n})();\n"
assert all(t not in app for t in ["CCDBG", "localStorage", "__shot", "window.claude"])
put(OUT / "js/app.js", app.encode())
put(OUT / "frame-bridge.js", (SCRIPTS / "frame-bridge.js").read_bytes())

source = BytesIO()
with gzip.GzipFile(fileobj=source, mode="wb", mtime=0) as gf, tarfile.open(fileobj=gf, mode="w") as tf:
    files = {"vendor/crayon-contraptions/upstream.tar.gz": up_bytes, "vendor/crayon-contraptions/fonts.tar.gz": font_bytes}
    for p in (
        SCRIPTS / "assemble.py", SCRIPTS / "app-lifecycle.js", SCRIPTS / "frame-bridge.js",
        VENDOR / "manifest.json", registry, ROOT / "src/games/CrayonContraptions.tsx",
        ROOT / "src/games/crayonContraptions.css", PUBLIC / "NOTICE.txt",
    ):
        files[str(p.relative_to(ROOT))] = p.read_bytes()
    for name, data in sorted(files.items()):
        info = tarfile.TarInfo(name)
        info.size = len(data)
        tf.addfile(info, BytesIO(data))
put(PUBLIC / "source.tar.gz", source.getvalue())
print("Crayon: pinned original physics, all 100 boards, Planck and fonts; isolated host assets verified.")
