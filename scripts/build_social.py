"""Compose the Open Graph card from the original car poster (requires Pillow)."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

root = Path(__file__).resolve().parents[1]
background = Image.new("RGBA", (1200, 630), "#0b0e15")
draw = ImageDraw.Draw(background)
for x in range(514, 1200, 34):
    draw.line((x, 0, x, 630), fill="#1a222e", width=1)
for y in range(0, 630, 34):
    draw.line((495, y, 1200, y), fill="#1a222e", width=1)
draw.line((34, 26, 1165, 26), fill="#333b48", width=1)
draw.line((34, 604, 1165, 604), fill="#333b48", width=1)
poster = Image.open(root / "public/images/apex-car.webp").convert("RGBA")
mobile_poster = poster.resize((600, 425), Image.Resampling.LANCZOS)
mobile_poster.save(root / "public/images/apex-car-mobile.webp", quality=83, method=6)
poster.thumbnail((800, 604), Image.Resampling.LANCZOS)
background.alpha_composite(poster, (424, 39))

draw = ImageDraw.Draw(background)
mono = ImageFont.truetype("DejaVuSansMono.ttf", 19)
display = ImageFont.truetype("DejaVuSansCondensed-Bold.ttf", 89)
body = ImageFont.truetype("DejaVuSans.ttf", 30)
draw.polygon([(63, 126), (86, 126), (82, 132), (59, 132)], fill="#ff303c")
draw.text((99, 119), "ANII / ENGINEERING PORTFOLIO", font=mono, fill="#b6c0d0")
draw.text((59, 172), "ANIRUDH", font=display, fill="#f4f5f7")
draw.text((59, 269), "SINGH", font=display, fill="#f4f5f7")
draw.text((59 + draw.textlength("SINGH", font=display), 269), ".", font=display, fill="#ff303c")
draw.text((63, 397), "Software, AI & data", font=body, fill="#c3cbd8")
draw.text((63, 534), "B.TECH CSIT / 2027", font=mono, fill="#a6aebb")
background.convert("RGB").save(root / "public/images/apex-share.webp", quality=89, method=6)
