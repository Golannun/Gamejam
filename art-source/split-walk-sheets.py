from pathlib import Path
from PIL import Image


SOURCE_DIR = Path("public/art-test")
OUTPUT_DIR = SOURCE_DIR / "walk"
OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

SHEETS = {
    "lin": "1a7e2c7c6d37540ab8dca047c5ad1fe8.png",
    "jin": "c6aa62745117e35c228e8c4509213a18.png",
    "gu": "de7c929af668e2fbf9b684b5f90f49b5.png",
}

for actor, filename in SHEETS.items():
    sheet = Image.open(SOURCE_DIR / filename).convert("RGBA")
    frame_width = sheet.width // 4
    for index in range(4):
        frame = sheet.crop((index * frame_width, 0, (index + 1) * frame_width, sheet.height))
        frame.save(OUTPUT_DIR / f"{actor}-{index}.png", optimize=True)
