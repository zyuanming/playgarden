# SPDX-License-Identifier: GPL-3.0-only
"""Verify the exact public author release, source and local emulator assets."""
from hashlib import sha256
from pathlib import Path
import tarfile

base = Path(__file__).resolve().parents[2] / "public/retro"
checks = {
    "big2small/big2small.gb": "59c096333f93c12c8eb25a5fcffa2be15001abcd5d20b9a82c2bc2dae7e625b2",
    "big2small/big2small-v1.0.0.tar.gz": "2871f5729bd1b0822e025a8f8dc9b8bcc0723011f0e1f8ae81c5e5b448bbe87a",
    "binjgb/binjgb.js": "85a2dd96d3664f380b068b38d0ef56b268fc1687b5cf3687bbd1f8503a012e84",
    "binjgb/binjgb.wasm": "53115a4b2915c71b188923238326816a48567f0a5d87a804ee266bb30602a3a6",
    "binjgb/source.tar.gz": "fb14c9c948323a82e139005646357935b2280147929f86643a441a34039821bd",
}
for name, expected in checks.items():
    assert sha256((base / name).read_bytes()).hexdigest() == expected, name

rom = (base / "big2small/big2small.gb").read_bytes()
assert len(rom) == 65536 and rom[0x134:0x13D] == b"BIG2SMALL"
assert rom[0x143] == 0x80 and rom[0x147:0x14A] == bytes((0x1B, 1, 2))
assert rom[0x14D] == (-sum(rom[0x134:0x14D]) - 25) & 255
with tarfile.open(base / "big2small/big2small-v1.0.0.tar.gz") as archive:
    assert archive.extractfile("big2small-1.0.0/LICENSE").read() == (base / "big2small/COPYING.txt").read_bytes()
    assert archive.getmember("big2small-1.0.0/Makefile")
with tarfile.open(base / "binjgb/source.tar.gz") as archive:
    for path, local in (
        ("LICENSE", "LICENSE.txt"),
        ("docs/binjgb.js", "binjgb.js"),
        ("docs/binjgb.wasm", "binjgb.wasm"),
    ):
        assert archive.extractfile("binjgb-666cb0c/" + path).read() == (base / "binjgb" / local).read_bytes()
    assert not any(x.name.endswith((".gb", ".gbc")) for x in archive.getmembers())

notice = (base / "big2small/NOTICE.txt").read_text()
for token in ("GPL", "CC BY 4.0", "ArMM1998", "Pixel Pete", "ac7f03b2bee1a850a427443999db2057bc426854"):
    assert token in notice, token
print("Big2Small: exact author ROM and source, core, notices and archives verified.")
