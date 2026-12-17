"""Crea og.jpg (1200x630): imagen de vista previa del inicio y de las categorías al compartir el enlace.
Se ejecuta a mano una vez: python3 scripts/crear_og.py"""
import glob
import random
from PIL import Image, ImageDraw, ImageFont, ImageFilter

W, H = 1200, 630
VERDE, NARANJA = (15, 61, 46), (251, 191, 119)
fb = "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf"
fr = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"

img = Image.new("RGB", (W, H), VERDE)
d = ImageDraw.Draw(img)
random.seed(7)
portadas = [p for p in sorted(glob.glob("covers/*.jpg")) if Image.open(p).size[0] >= 250]
elegidas = random.sample(portadas, 2)
x = 700
for i, p in enumerate(elegidas):
    c = Image.open(p).convert("RGB")
    h = 380 if i == 0 else 310
    c = c.resize((int(c.width * h / c.height), h), Image.LANCZOS)
    sombra = Image.new("RGBA", (c.width + 40, c.height + 40), (0, 0, 0, 0))
    ImageDraw.Draw(sombra).rectangle((20, 26, 20 + c.width, 26 + c.height), fill=(0, 0, 0, 120))
    sombra = sombra.filter(ImageFilter.GaussianBlur(12))
    y = (H - c.height) // 2
    img.paste(sombra, (x - 20, y - 20), sombra)
    img.paste(c, (x, y))
    x += c.width + 24
d.rectangle((60, 235, 120, 241), fill=NARANJA)
d.text((60, 262), "Libros Cristianos X", font=ImageFont.truetype(fb, 48), fill="white")
d.text((60, 340), "Catálogo de libros cristianos\nen español", font=ImageFont.truetype(fr, 30), fill=(207, 227, 216), spacing=8)
d.text((60, 460), "Busca por título, autor o tema", font=ImageFont.truetype(fr, 24), fill=NARANJA)
img.save("og.jpg", quality=86)
print("og.jpg creado")
