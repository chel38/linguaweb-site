"""Builds website images from the canonical LinguaWeb app icon."""

from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageFont


ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT.parent / "LinguaWeb/Resources/Assets.xcassets/AppIcon.appiconset/AppIcon-1024.png"
ASSETS = ROOT / "assets"
ASSETS.mkdir(exist_ok=True)


def save_icon(size, name):
    image = Image.open(SOURCE).convert("RGB")
    image.resize((size, size), Image.Resampling.LANCZOS).save(ASSETS / name, optimize=True)


def gradient(size, start, end):
    image = Image.new("RGB", size, start)
    draw = ImageDraw.Draw(image)
    width, height = size
    for y in range(height):
        t = y / max(height - 1, 1)
        color = tuple(round(a + (b - a) * t) for a, b in zip(start, end))
        draw.line((0, y, width, y), fill=color)
    return image


def create_og():
    width, height = 1200, 630
    image = gradient((width, height), (10, 12, 35), (49, 38, 150)).convert("RGBA")

    glow = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    draw = ImageDraw.Draw(glow)
    draw.ellipse((650, -260, 1500, 580), fill=(34, 211, 238, 62))
    draw.ellipse((-300, 260, 650, 1100), fill=(139, 92, 246, 100))
    glow = glow.filter(ImageFilter.GaussianBlur(90))
    image = Image.alpha_composite(image, glow)

    icon = Image.open(SOURCE).convert("RGBA").resize((246, 246), Image.Resampling.LANCZOS)
    mask = Image.new("L", (246, 246), 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, 246, 246), radius=54, fill=255)
    icon.putalpha(mask)
    shadow = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    shadow_draw = ImageDraw.Draw(shadow)
    shadow_draw.rounded_rectangle((86, 186, 344, 444), radius=56, fill=(0, 0, 0, 120))
    shadow = shadow.filter(ImageFilter.GaussianBlur(28))
    image = Image.alpha_composite(image, shadow)
    image.alpha_composite(icon, (92, 192))

    draw = ImageDraw.Draw(image)
    bold = ImageFont.truetype("C:/Windows/Fonts/segoeuib.ttf", 78)
    small = ImageFont.truetype("C:/Windows/Fonts/segoeuib.ttf", 30)
    body = ImageFont.truetype("C:/Windows/Fonts/segoeui.ttf", 36)
    draw.text((390, 195), "LINGUAWEB", font=bold, fill=(255, 255, 255))
    draw.text(
        (392, 296),
        "Сайты на вашем языке.",
        font=body,
        fill=(220, 219, 255),
    )
    draw.text(
        (392, 362),
        "Перевод внутри страницы. Дизайн остаётся.",
        font=small,
        fill=(166, 178, 230),
    )
    pill = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    ImageDraw.Draw(pill).rounded_rectangle(
        (392, 438, 690, 490),
        radius=26,
        fill=(255, 255, 255, 36),
    )
    image = Image.alpha_composite(image, pill)
    draw = ImageDraw.Draw(image)
    draw.text((416, 449), "iOS 17+  ·  Smart Engine", font=small, fill=(255, 255, 255))

    image.convert("RGB").save(ASSETS / "og-image.png", optimize=True)


if __name__ == "__main__":
    save_icon(1024, "app-icon.png")
    save_icon(512, "icon-512.png")
    save_icon(180, "apple-touch-icon.png")
    save_icon(64, "favicon.png")
    create_og()
    print("Website assets generated.")
