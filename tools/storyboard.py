"""Storyboard sheet: 8 key shots with number, framing, duration and line. python tools/storyboard.py <project>"""
import sys, os
from PIL import Image, ImageDraw, ImageFont
P = sys.argv[1]
SH = [
 ('3.6', '1 · Wide to close · push-in', '0–4.5 s', 'Dawn sunburst, emerald terraces; one red cherry on the gold axis', 'Tinggi di perbukitan, pagi dimulai.'),
 ('5.6', '2 · Close · split + tilt down', '4.5–7 s', 'The cherry opens like two door leaves; the green bean falls', 'Sebutir buah kopi jatuh.'),
 ('9.6', '3 · Medium · tilt down, settle', '7–12 s', 'Floor 3, the roaster: the bean tumbles, green to bronze, crackles on the beat', 'Api mengubahnya dari hijau menjadi perunggu.'),
 ('12.9', '4 · Insert · push-in on dial', '12–13.5 s', 'Doors close; near-silence, clock ticks; the needle clunks to floor 2', '—'),
 ('16.6', '5 · Overhead · rotating, mirrored', '13.5–18.5 s', 'The mill: three shudders, the bean shatters into sixteen shards', 'Baja memecahnya menjadi seribu bintang.'),
 ('18.9', '6 · Overhead · lock (signature)', '18.5–20 s', 'The shards lock into an eight-point star; tutti hit; medallion 2', '—'),
 ('22.6', '7 · Medium · tilt down the streams', '20–24.5 s', 'Floor 1: star folds into the medallion disc; two gold streams fill the cup', 'Air panas menarik keluar emasnya.'),
 ('28.6', '8 · Wide · pull back + crane up', '24.5–30 s', 'The tower is the coffee machine; the sun rises again; KOPI lights one letter per beat', 'Dan kota pun terbangun.'),
]
w, cols = 760, 2
ims = [Image.open(f'{P}/storyboard/frames/s_{t}.jpg').resize((w, w * 9 // 16)) for t, *_ in SH]
ih, cap = ims[0].height, 118
F = lambda s, b=False: ImageFont.truetype(f'{P}/fonts/JosefinSans[wght].ttf', s)
sheet = Image.new('RGB', (cols * w + (cols + 1) * 24, 110 + (len(SH) + 1) // 2 * (ih + cap + 24)), '#0d0b09')
d = ImageDraw.Draw(sheet)
d.text((24, 22), "THE BEAN'S DESCENT  ·  storyboard  ·  30 s  ·  Art Deco", font=ImageFont.truetype(f'{P}/fonts/Limelight-Regular.ttf', 40), fill='#f3d98b')
for i, (im, (t, fr, du, act, sub)) in enumerate(zip(ims, SH)):
    x, y = 24 + (i % cols) * (w + 24), 100 + (i // cols) * (ih + cap + 24)
    sheet.paste(im, (x, y)); d.rectangle([x - 1, y - 1, x + w, y + ih], outline='#c9a24b')
    d.text((x, y + ih + 10), f'{fr}   ·   {du}', font=F(24), fill='#f3d98b')
    d.text((x, y + ih + 44), act, font=F(20), fill='#f2e8d5')
    d.text((x, y + ih + 76), f'Subtitle: {sub}', font=F(20), fill='#cbbd9f')
sheet.save(f'{P}/storyboard/storyboard.jpg', quality=90); print(sheet.size)
