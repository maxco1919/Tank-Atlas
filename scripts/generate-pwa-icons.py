from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'public/icons'
OUT.mkdir(parents=True, exist_ok=True)

SCALE = 4
SIZE = 512 * SCALE
BG = (75, 93, 58, 255)
TANK = (244, 241, 232, 255)
DARK = (47, 51, 39, 255)


def draw_icon() -> Image.Image:
    img = Image.new('RGBA', (SIZE, SIZE), BG)
    d = ImageDraw.Draw(img)

    # 阴影 / 履带
    d.rounded_rectangle([110 * SCALE, 322 * SCALE, 402 * SCALE, 392 * SCALE], radius=28 * SCALE, fill=DARK)
    # 履带内圈
    d.rounded_rectangle([126 * SCALE, 336 * SCALE, 386 * SCALE, 378 * SCALE], radius=16 * SCALE, fill=BG)
    for cx in (160, 230, 300, 370):
        d.ellipse(
            [(cx - 18) * SCALE, 342 * SCALE, (cx + 18) * SCALE, 378 * SCALE],
            fill=TANK, outline=DARK, width=4 * SCALE,
        )

    # 车体
    d.polygon(
        [
            (140 * SCALE, 330 * SCALE),
            (176 * SCALE, 238 * SCALE),
            (348 * SCALE, 238 * SCALE),
            (394 * SCALE, 330 * SCALE),
        ],
        fill=TANK,
    )
    # 炮塔
    d.rounded_rectangle([212 * SCALE, 184 * SCALE, 320 * SCALE, 246 * SCALE], radius=14 * SCALE, fill=TANK)
    # 炮管
    d.rounded_rectangle([304 * SCALE, 198 * SCALE, 440 * SCALE, 216 * SCALE], radius=6 * SCALE, fill=TANK)
    d.rounded_rectangle([432 * SCALE, 192 * SCALE, 448 * SCALE, 222 * SCALE], radius=4 * SCALE, fill=DARK)

    return img.resize((512, 512), Image.LANCZOS)


icon = draw_icon()
icon.save(OUT / 'icon-512.png', 'PNG')
icon.resize((192, 192), Image.LANCZOS).save(OUT / 'icon-192.png', 'PNG')
icon.resize((96, 96), Image.LANCZOS).save(OUT / 'apple-touch-icon.png', 'PNG')
print('已生成 icon-192.png / icon-512.png / apple-touch-icon.png')
