# SPDX-License-Identifier: GPL-3.0-only
"""Pin the preferred original µCity cartridge and its corresponding sources."""
from hashlib import sha256
from pathlib import Path
import tarfile

folder = Path(__file__).resolve().parents[2] / "public/retro/ucity"
rom = (folder / "ucity.gbc").read_bytes()
source = folder / "ucity-v1.3-source.tar.gz"
assert sha256(rom).hexdigest() == "9422ee2ca7b7ea1d46b58b2a429fff3f354dfd3e732dee1e7ae6220f148ce6e0"
assert sha256(source.read_bytes()).hexdigest() == "ca9f9c5f7efceb712cd804ba2d9653dae20a8ee40e2ac121632206e860e1930d"
assert len(rom) == 131072 and rom[0x134:0x13D] == b"MICROCITY"
assert rom[0x143] == 0xC0 and rom[0x147:0x14A] == bytes((0x1B, 2, 4))
assert rom[0x14D] == (-sum(rom[0x134:0x14D]) - 25) & 255
assert int.from_bytes(rom[0x14E:0x150], "big") == (sum(rom) - sum(rom[0x14E:0x150])) & 65535
assert not list(folder.glob("*compat*"))
prefix = "ucity-1.3/"
with tarfile.open(source) as archive:
    for path in (
        "Makefile",
        "source/room_game/room_game.asm",
        "source/room_save_menu/room_save_menu.asm",
        "resources/music/city.mod",
        "resources/gfx/city_tiles.gbr",
        "tools/compress/rle.c",
        "tools/mod2gbt/mod2gbt.c",
    ):
        assert archive.getmember(prefix + path).isfile()
    for member in archive.getmembers():
        assert member.name.startswith(prefix) or member.name == prefix[:-1]
        assert not member.name.lower().endswith((".exe", ".dll", ".gb", ".gbc"))
        assert member.isfile() or member.isdir()
    assert archive.extractfile(prefix + "gpl-3.0.txt").read() == (folder / "COPYING.txt").read_bytes()
    gbt = archive.extractfile(prefix + "source/engine/gbt_player.asm").read().decode()
    expected = "\n".join(line.removeprefix(";").removeprefix(" ") for line in gbt.splitlines()[8:29]) + "\n"
    assert expected == (folder / "GBT-PLAYER-LICENSE.txt").read_text()
for text in ("d1880a2a112d7c26f16c0fc06a15b6c32fdc9137", "CC BY-SA 4.0", "BSD-2-Clause", "GNU GPL"):
    assert text in (folder / "NOTICE.txt").read_text()
print("µCity: preferred 128 KiB original ROM, full SRAM header, source archive and notices verified.")
