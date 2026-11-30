import json
import re
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
DATA_PATH = ROOT / 'src/data/tanks.json'
AI_DIR = ROOT / 'source-images/ai-generated'
OUT_DIR = ROOT / 'public/images/tanks'

MANUAL = {
    't-34-1940': 'Photorealistic_museum_photogra_2026-11-29T15-10-50.png',
}


def normalize(value: str) -> str:
    return re.sub(r'[^a-z0-9]', '', value.lower())


tanks = json.loads(DATA_PATH.read_text(encoding='utf-8'))
ai_files = list(AI_DIR.glob('*.png')) if AI_DIR.exists() else []
file_index = {normalize(p.stem): p for p in ai_files}

replaced = []
missing = []

for tank in tanks:
    tank_id = tank['id']
    source = None

    for file_key, path in file_index.items():
        if file_key.startswith(normalize(tank_id)):
            source = path
            break

    if source is None and tank_id in MANUAL:
        candidate = AI_DIR / MANUAL[tank_id]
        if candidate.exists():
            source = candidate

    if source is None:
        missing.append(tank_id)
        continue

    with Image.open(source) as image:
        image = image.convert('RGB')
        if image.width > 900:
            ratio = 900 / image.width
            image = image.resize((900, round(image.height * ratio)), Image.LANCZOS)
        image.save(OUT_DIR / f'{tank_id}.webp', 'WEBP', quality=84, method=5)

    image_meta = tank.setdefault('image', {})
    image_meta['path'] = f'images/tanks/{tank_id}.webp'
    image_meta['caption'] = f'{tank["name"]} · AI 写实示意图'
    image_meta['source'] = (
        tank.get('references', [{}])[0].get('url')
        or image_meta.get('source')
        or 'https://en.wikipedia.org/'
    )
    image_meta['license'] = 'AI 生成图（非真实历史照片）'
    image_meta['author'] = 'AI 生成 · 基于公开型号资料'
    image_meta.pop('licenseUrl', None)
    replaced.append(tank_id)

DATA_PATH.write_text(json.dumps(tanks, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')

print(f'已替换 {len(replaced)} 张占位图为 AI 生成 WebP')
print(f'仍缺 {len(missing)} 张：')
for tank_id in missing:
    print(' -', tank_id)
