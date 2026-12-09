# SPDX-License-Identifier: GPL-3.0-only
"""Verify the exact author cartridge and the tagged Libbet build source."""
from hashlib import sha256
from pathlib import Path
import tarfile

folder = Path(__file__).resolve().parents[2] / "public/retro/libbet"
rom = (folder / "libbet.gb").read_bytes()
source = folder / "libbet-v0.08-source.tar.gz"
assert sha256(rom).hexdigest() == "3607412031c8287cf878299ce96e581e85b852dde703806343b95576fa3ff1a9"
assert sha256(source.read_bytes()).hexdigest() == "dbfaa31c58d75d21540cc40ce453369bdbcc17b7d9552ce0ff82c583a82a53c5"
assert len(rom) == 32768 and rom[0x134:0x13A] == b"LIBBET"
assert rom[0x143] == 0x80 and rom[0x146:0x14A] == bytes((3, 0, 0, 0))
assert rom[0x14D] == (-sum(rom[0x134:0x14D])-25)&255
assert int.from_bytes(rom[0x14E:0x150], "big") == (sum(rom)-sum(rom[0x14E:0x150]))&65535
prefix = "libbet-v0.08/"
with tarfile.open(source) as archive:
    for path in (
        "LICENSE", "README.md", "CHANGES.txt", "makefile", "obj/gb/index.txt",
        "05-burndown/note_from_nocash.md", "src/main.z80", "src/floormodel.z80",
        "src/instructions.z80", "src/audio.z80", "src/global.inc",
        "tilesets/floorpieces.png", "tilesets/Libbet.ec", "tilesets/Libbet.png",
        "tilesets/sgbborder.png", "tilesets/vwf7_cp144p.png",
        "tools/savescan.py", "tools/extractcels.py", "tools/pitchtable.py",
    ):
        assert archive.getmember(prefix + path).isfile()
    for member in archive.getmembers():
        assert member.name.startswith(prefix) or member.name == prefix[:-1]
        assert member.isfile() or member.isdir()
        assert not member.name.lower().endswith((".exe", ".gb", ".gbc", ".gba", ".nes", ".nds"))
    assert archive.extractfile(prefix + "LICENSE").read() == (folder / "LICENSE.txt").read_bytes()
    assert b"def NUM_FLOORS equ 6" in archive.extractfile(prefix + "src/global.inc").read()
for name in ("Martin Korth", "Damian Yerrick", "zlib", "46a765a2c01701bffb8c0b7dd6e4be3a6b193090"):
    assert name in (folder / "NOTICE.txt").read_text()
print("Libbet: exact 32 KiB author ROM without SRAM, six floors, and tagged build source verified.")
