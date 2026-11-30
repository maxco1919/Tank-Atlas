import json
import os
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
IMAGE_DIR = ROOT / 'public/images/tanks'
IMAGE_DIR.mkdir(parents=True, exist_ok=True)

tanks = json.loads((ROOT / 'src/data/tanks.json').read_text(encoding='utf-8'))
palette = [(111, 130, 88), (138, 109, 59), (92, 107, 122), (122, 91, 76), (75, 93, 58), (154, 123, 63)]

font_path = Path('C:/Windows/Fonts/msyh.ttc')
font = ImageFont.truetype(str(font_path), 26) if font_path.exists() else ImageFont.load_default()
small_font = ImageFont.truetype(str(font_path), 16) if font_path.exists() else ImageFont.load_default()

for i, tank in enumerate(tanks):
    w, h = 640, 480
    color = palette[i % len(palette)]
    img = Image.new('RGB', (w, h), '#ebe6d8')
    d = ImageDraw.Draw(img)
    d.rectangle([0, 0, w, 12], fill=color)

    d.rounded_rectangle([110, 285, 530, 345], radius=26, fill=color)
    d.rounded_rectangle([140, 300, 500, 330], radius=12, fill='#d8d2c0')
    d.polygon([(165, 285), (190, 205), (450, 205), (495, 285)], fill=color)
    d.rounded_rectangle([255, 165, 400, 215], radius=16, fill=color)
    d.rounded_rectangle([385, 182, 570, 196], radius=6, fill=color)
    for cx in (195, 280, 365, 450):
        d.ellipse([cx - 22, 298, cx + 22, 342], fill='#d8d2c0', outline=color, width=8)

    d.text((w // 2, 400), tank['name'], anchor='mm', font=font, fill='#23271d')
    d.text((w // 2, 440), f"{tank['year']} · 示意插图（待替换）", anchor='mm', font=small_font, fill='#6b705f')

    out = IMAGE_DIR / f"{tank['id']}.webp"
    img.save(out, 'WEBP', quality=82)

placeholder = IMAGE_DIR.parent / 'placeholder.svg'
print(f'已生成 {len(tanks)} 张 WebP 占位图')
