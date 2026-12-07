#!/usr/bin/env python3
"""Decode sibling *.png.b64 files into PNG binaries."""
from pathlib import Path
import base64

here = Path(__file__).resolve().parent
for b64_path in sorted(here.glob("*.png.b64")):
    out = b64_path.with_suffix("")  # strips .b64 -> .png
    data = base64.b64decode(b64_path.read_text().strip())
    out.write_bytes(data)
    print(f"wrote {out.name} ({len(data)} bytes)")
