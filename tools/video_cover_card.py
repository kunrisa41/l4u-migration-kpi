# Standard cover card for Food Amigo / LFY how-to videos (same look as "How to turn on Table Reservation")
from PIL import Image, ImageDraw, ImageFont
NAVY = (15, 23, 42)
F = lambda w, s: ImageFont.truetype(f'/usr/share/fonts/opentype/inter/Inter-{w}.otf', s)
def card(W, H, title, sub, url, aud='internal', items=None, out='card.png'):
    k = W / 1920
    im = Image.new('RGB', (W, H), NAVY); d = ImageDraw.Draw(im)
    label = 'LOCAL FOR YOU · INTERNAL' if aud == 'internal' else 'LOCAL FOR YOU · HOW-TO'
    rows = [(label, F('Bold', round(34 * k)), (153, 246, 228), 26), (title, F('Bold', round(76 * k)), (255, 255, 255), 26),
            (sub, F('Regular', round(40 * k)), (203, 213, 225), 26), (url, F('Medium', round(36 * k)), (255, 193, 7), 26)]
    rows = [r for r in rows if r[0]]
    if items:
        rows.append(('In this video', F('Bold', round(30 * k)), (255, 193, 7), 14))
        for it in items: rows.append(('✓  ' + it, F('Regular', round(34 * k)), (241, 245, 249), 12))
    hts = [r[1].size + round(r[3] * k) for r in rows]
    top = max(round(H * 0.12), round((H - sum(hts)) * (0.42 if not items else 0.38)))
    if not items: top = round(380 * H / 1240) if 380 * H / 1240 + sum(hts) < H * 0.9 else top
    y = top; x = round(120 * k)
    for (t, f, c, gap), h in zip(rows, hts):
        if t == 'In this video': y += round(18 * k)
        d.text((x, y), t, font=f, fill=c); y += h
    im.save(out); return out
