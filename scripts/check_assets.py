"""Check the binary model structure, poster dimensions, and configured optional files."""
import json
from pathlib import Path
import struct
import subprocess

root = Path(__file__).resolve().parents[1]
config = json.loads(subprocess.check_output([
    "node", "--input-type=module", "-e",
    'import { assets } from "./content/portfolio.ts"; console.log(JSON.stringify(assets));'
], cwd=root, text=True))

for key, url in config.items():
    if not url:
        continue
    local = root / "public" / url.lstrip("/")
    assert local.is_file(), f"Missing {key}: {local}"
    assert local.stat().st_size > 0
    if key in ("resume", "cv", "deloitte"):
        with local.open("rb") as stream:
            assert stream.read(5) == b"%PDF-", f"Invalid PDF: {local}"
    print(f"{local.relative_to(root)} · {local.stat().st_size:,} bytes")

glb = root / "public" / config["car"].lstrip("/")
with glb.open("rb") as stream:
    magic, version, length, json_length, chunk_type = struct.unpack("<4sIII4s", stream.read(20))
    assert (magic, version, chunk_type) == (b"glTF", 2, b"JSON")
    assert length == glb.stat().st_size and length <= 5_000_000
    data = json.loads(stream.read(json_length))
    binary_length, binary_type = struct.unpack("<I4s", stream.read(8))
    assert binary_type == b"BIN\0" and binary_length + stream.tell() == length
    assert len([node for node in data["nodes"] if node.get("name", "").endswith("wheel pivot")]) == 4
    assert not data.get("images"), "The original car uses untextured materials"
    batches = sum(len(mesh["primitives"]) for mesh in data["meshes"])
    triangles = sum(data["accessors"][primitive["indices"]]["count"] // 3
                    for mesh in data["meshes"] for primitive in mesh["primitives"])
    print(f"{triangles:,} GLB triangles · {batches} draw batches · four wheel pivots")

for key, expected in (("poster", (1200, 850)), ("mobilePoster", (600, 425)), ("socialImage", (1200, 630))):
    with (root / "public" / config[key].lstrip("/")).open("rb") as stream:
        header = stream.read(30)
        assert header[:4] == b"RIFF" and header[8:12] == b"WEBP"
        if header[12:16] == b"VP8X":
            dims = (1 + int.from_bytes(header[24:27], "little"), 1 + int.from_bytes(header[27:30], "little"))
        else:
            assert header[12:16] == b"VP8 " and header[23:26] == bytes((0x9d, 1, 0x2a))
            dims = struct.unpack("<HH", header[26:30])
        assert dims == expected, f"{key}: expected {expected}, got {dims}"
