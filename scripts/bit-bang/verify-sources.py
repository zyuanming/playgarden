# SPDX-License-Identifier: GPL-3.0-only
"""Pin the bytes from Bit Bang's original author-hosted Mod 1 web cartridge."""
from hashlib import sha256
from pathlib import Path
import tarfile

folder = Path(__file__).resolve().parents[2] / "public/retro/bit-bang"
rom = (folder / "bit_bang.gb").read_bytes()
source = folder / "bit-bang-web-mod-1-source.tar.gz"
assert sha256(rom).hexdigest() == "325c7174ee0829c60b8125ca7aeae01a7bc7166b1b03e6c37cc7f36ebe164c67"
assert sha256(source.read_bytes()).hexdigest() == "5010079b23d33decc5a8b78711171fb81d82b2a19c2f795ac9df418fc4bfc6fb"
assert len(rom) == 32768 and rom[0x134:0x13C] == b"BIT_BANG"
assert rom[0x143] == 0 and rom[0x147:0x14A] == bytes(3)
assert rom[0x14D] == (-sum(rom[0x134:0x14D]) - 25) & 255
assert int.from_bytes(rom[0x14E:0x150], "big") == (sum(rom) - sum(rom[0x14E:0x150])) & 65535
prefix = "bit-bang-web-mod-1/"
with tarfile.open(source) as archive:
    for path in (
        "Makefile", "src/main.c", "src/puzzles.c", "src/ecto.c", "BUILD-WEB-ROM.md",
        "provenance/web-pan-source.diff", "provenance/historical-editable-assets-readme.md",
        "res/assets/bkg_map.gbm", "res/assets/bkg_tiles.gbr", "res/assets/spr_ecto.gbr",
        "res/assets/title_screen.gbm", "res/assets/mus_first_half.uge",
        "res/assets/mus_second half.uge", "res/assets/mus_title_screen.uge",
        "vendor/hUGEDriver/hUGEDriver.asm", "vendor/hUGEDriver/tools/rgb2sdas.py",
        "vendor/gbdk-notices/LICENSE_GPLV2_LE", "vendor/gbdk-notices/LICENSE_SDCC",
    ):
        assert archive.getmember(prefix + path).isfile()
    for member in archive.getmembers():
        assert member.name.startswith(prefix) or member.name == prefix[:-1]
        assert member.isfile() or member.isdir()
        assert not member.name.lower().endswith((".exe", ".dll", ".gb", ".gbc"))
    read = lambda path: archive.extractfile(prefix + path).read()
    assert read("LICENSE").decode().splitlines() == (folder / "COPYING.txt").read_text().splitlines()
    assert b"dedicated to the public domain" in read("vendor/hUGEDriver/README.md")
    assert sha256(read("lib/hUGEDriver.lib")).hexdigest() == "274b00e9dd140f6d9587f52f26a9f9b65b11c60b083121101aaa0b7ad7e306ae"
for text in ("CC BY-SA 4.0", "GNU GPL", "13a26513498637baee9997bd3cad9476224db723"):
    assert text in (folder / "NOTICE.txt").read_text()
print("Bit Bang: exact 32 KiB author web cartridge, ROM-only header, corresponding source and notices verified.")
