#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-only
"""Locally materialize an exact audited browser build, then prepare the isolated host."""
from concurrent.futures import ThreadPoolExecutor
from hashlib import sha256
from io import BytesIO
from pathlib import Path
from tempfile import NamedTemporaryFile
import subprocess
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED
import argparse
import json
import tarfile

ROOT = Path(__file__).resolve().parents[2]
HERE = ROOT / 'scripts/hex-a-hop'
OUT = ROOT / 'public/hex-a-hop'
LEAF = 'https://leafarcade.com/computer-games/vendor/hex-a-hop/'
MIRROR = 'https://zyuanming.github.io/playgarden/hex-a-hop/leaf/'
LOCK = json.loads((HERE / 'leaf-lock.json').read_text())
ARCHIVE_SHA = '7c53916830db8f15fff87b4873acb83693d63b66e74cb36bcd39507bce1d56c0'


def valid(data, pin):
    return len(data) == pin['bytes'] and sha256(data).hexdigest() == pin['sha256']


def retrieve(path):
    pin = LOCK[path]
    out = OUT / 'leaf' / path
    if out.is_file() and valid(out.read_bytes(), pin):
        out.chmod(0o644)
        return
    out.parent.mkdir(parents=True, exist_ok=True)
    for base in (LEAF, MIRROR):
        with NamedTemporaryFile(dir=out.parent, delete=False) as temp:
            candidate = Path(temp.name)
        try:
            result = subprocess.run(['curl', '--fail', '--silent', '--location',
                '--proto', '=https', '--proto-redir', '=https', '--max-time', '35',
                '--retry', '1', '--max-filesize', str(pin['bytes']),
                '--output', str(candidate), base + path], check=False)
            if result.returncode == 0 and valid(candidate.read_bytes(), pin):
                candidate.chmod(0o644)
                candidate.replace(out)
                return
        finally:
            candidate.unlink(missing_ok=True)
    raise SystemExit('Missing or unverified Hex-a-Hop asset: ' + path)


def patch_runtime():
    upstream = (OUT / 'leaf/runtime.js').read_text()
    # Each delta is keyed to a single, exact expression in the frozen Leaf build.
    def replace(old, new):
        nonlocal upstream
        if upstream.count(old) != 1:
            raise ValueError('Adaptation point changed: ' + old)
        upstream = upstream.replace(old, new)
    replace('var send = (type, extra = {}) => parent.postMessage({ type: `leaf-computer-${type}`, gameId, ...extra }, location.origin);',
            'var port = window.playgardenHex; var send = port.send;')
    start = upstream.index('  window.addEventListener("message", (event) => {', upstream.index('  var port = window.playgardenHex;'))
    end = upstream.index('  canvas.addEventListener("contextmenu"', start)
    upstream = upstream[:start] + '  port.connect({key, release, pause, resume, contexts, focus: () => canvas.focus({preventScroll:true})});\n' + upstream[end:]
    replace('const response = await fetch("package.json");\n    if (!response.ok) throw Error("Missing game package.");\n    const manifest = await response.json();\n    status("Downloading Hex-a-Hop\\u2026");\n    const [script, wasm, archive] = await Promise.all([checked(manifest.script), checked(manifest.wasm), checkedBundle(manifest.data)]);',
            'const { script, wasm, archive, saves } = await port.acquire();')
    replace('disk = await openSaveStore({ messages: { gameId }, fs: watchEmscriptenFS(engine.FS), root: "/saves", namespace: `computer:hex-a-hop:${manifest.edition}`, status: (value) => send("saves", { status: value === "ready" ? "available" : value }) });',
            'disk = port.mountDisk(engine.FS, saves);')
    replace('    canvas.focus();\n    send("ready");\n    if (document.hidden) pause();',
            '    port.ready();\n    if (document.hidden) pause();')
    (OUT / 'frame/leaf-local.js').write_text(upstream)


def verify_original():
    leaf = OUT / 'leaf'
    original = b''.join((leaf/'source'/('hex-a-hop-original.tar.xz.part0'+n)).read_bytes() for n in ('1','2'))
    if sha256(original).hexdigest() != ARCHIVE_SHA:
        raise ValueError('Debian original source mismatch')
    with tarfile.open(fileobj=BytesIO(original), mode='r:xz') as src, ZipFile(leaf/'game.zip') as z:
        by_name = {item.filename: item for item in z.infolist()}
        expected = {m.name[len('hexahop/'):]: m for m in src.getmembers()
                    if m.isfile() and m.name.startswith('hexahop/data/') and Path(m.name).suffix in {'.png','.dat','.ogg','.wav'}}
        assert set(by_name) == set(expected) | {'data/LeafFont.ttf'}
        assert len(by_name) == len(z.namelist())
        for p, m in expected.items():
            if z.read(p) != src.extractfile(m).read():
                raise ValueError('Art/level/audio not byte-identical with Debian: ' + p)
        assert sha256(z.read('data/LeafFont.ttf')).hexdigest() == 'e64e508b2aa2880f907e470c4550980ec4c0694d103a43f36150ac3f93189bee'
        for name in ('COPYING','AUTHORS','README'):
            assert src.extractfile('hexahop/'+name).read() == (leaf/name).read_bytes()
        data = z.read('data/levels.dat')
        assert sha256(data).hexdigest() == '9b66321648344399ab9941d17c0e679ff5dfdfef3e1e05271df6caed68e07992'
        verify_campaign(data)


def verify_campaign(data):
    # PackFile1::Read: trailing 32-bit size covers only the entry payload.
    off = len(data) - 4 - int.from_bytes(data[-4:], 'little')
    entries = {}
    while off < len(data)-4:
        end = off + 4 + int.from_bytes(data[off:off+4], 'little')
        assert off + 4 < end <= len(data)-4
        name, block = data[off+4:end].split(b'\0', 1)
        assert name not in entries and block
        entries[name] = block
        off = end
    assert off == len(data)-4
    world = entries.pop(b'Levels\\map_maybe\\map.lev')
    # Every authored map path occurs literally in the map's string records.
    assert len(entries) == 100
    assert {n for n in entries if n in world} == entries.keys()
    assert b'Levels\\0_green\\triangular.lev' in entries
    assert any(n.endswith(b'HUB.LEV') for n in entries)


def package_changes():
    files = ['scripts/hex-a-hop/materialize.py','scripts/hex-a-hop/leaf-lock.json',
             'public/hex-a-hop/NOTICE.txt','public/hex-a-hop/source/index.html',
             'public/hex-a-hop/frame/index.html','public/hex-a-hop/frame/bridge.js',
             'src/games/HexAHop.tsx','src/games/hexAHop.css']
    with ZipFile(OUT/'source/playgarden-integration.zip','w',ZIP_DEFLATED) as z:
        for path in files:
            record = ZipInfo(path,(2026,12,9,0,0,0))
            z.writestr(record,(ROOT/path).read_bytes(),compress_type=ZIP_DEFLATED)


if __name__ == '__main__':
    p = argparse.ArgumentParser()
    p.add_argument('--full', action='store_true')
    args = p.parse_args()
    files = LOCK if args.full else [f for f in LOCK if not f.startswith('source/')]
    with ThreadPoolExecutor(max_workers=6) as pool:
        list(pool.map(retrieve, files))
    patch_runtime()
    if args.full:
        verify_original()
        package_changes()
    print('Verified Hex-a-Hop frozen runtime' + ', 100 original map boards and corresponding source' * args.full)
