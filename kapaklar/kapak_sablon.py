"""İçini Gör ortak kapak şablonu: 1440x2560 (9:16), profil ızgarası 3:4 kırpmasına güvenli."""
import sys, math, random
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont
sys.path.insert(0, '/home/claude/aku'); sys.path.insert(1, '/home/claude/kombi')
import aengine as E
from aengine import (mix, ease, clamp, A, BG, NAVY2, NAVY3, TEAL, TEAL_D, TEAL_L, STEEL, STEEL_D, STEEL_DD, STEEL_L,
                     ORANGE, ORANGE_D, ORANGE_L, RED, RED_D, RED_L, WHITE, YEL, GREEN, FONT, F10, F12, F14, F16, F20, F24, W, H, BT, XX, YY)
import ascenes as AS
import kparts as KP
sys.path.insert(2, '/home/claude/lastik')
import lscenes as LS
sys.path.insert(3, '/home/claude/kislastik')
import wscenes as WS
sys.path.insert(4, '/home/claude/antifriz')
import fscenes as FZ
sys.path.insert(5, '/home/claude/bugu')
import bscenes as BZ
sys.path.insert(6, '/home/claude/dpf')
import dscenes as DZ
sys.path.insert(7, '/home/claude/volan')
import vscenes as VZ
sys.path.insert(8, '/home/claude/dct')
import escenes as EZ
sys.path.insert(9, '/home/claude/egr')
import gscenes as GZ

FB = ImageFont.truetype(FONT, 40); FQ = ImageFont.truetype(FONT, 17); FS = ImageFont.truetype(FONT, 13)
CX, CY = 360, 540   # konu merkezi (sanat koordinatı)


def base():
    a = E.bg(1.0, (0, 0)).copy()
    E.radial_glow(a, CX, CY, 400, mix(BG, TEAL_D, .7), .75)
    return a


def frame_ring(d):
    r = 300
    d.ellipse([CX - r, CY - r, CX + r, CY + r], outline=TEAL, width=4)
    d.arc([CX - r - 16, CY - r - 16, CX + r + 16, CY + r + 16], 200, 250, fill=TEAL_L, width=6)
    d.arc([CX - r - 16, CY - r - 16, CX + r + 16, CY + r + 16], 20, 70, fill=TEAL_L, width=6)
    for k in range(36):
        a = k * math.pi / 18; L = 14 if k % 3 == 0 else 7
        d.line([(CX + math.cos(a) * (r - 4), CY + math.sin(a) * (r - 4)), (CX + math.cos(a) * (r - 4 - L), CY + math.sin(a) * (r - 4 - L))], fill=TEAL_D, width=3)


def paste_sprite(im, path, cx, cy, width):
    s = Image.open(path).convert('RGBA'); sc = width / s.width
    s = s.resize((int(s.width * sc), int(s.height * sc)), Image.LANCZOS)
    a = np.array(s); a[..., 3] = np.where(a[..., 3] > 127, 255, 0); s = Image.fromarray(a)
    im.paste(s, (int(cx - s.width / 2), int(cy - s.height / 2)), s)


# ---------------- konular ----------------
def gear(d, cx, cy, r, n, ang, col, out, hole=.25):
    pts = []
    for k in range(n * 2):
        a0 = ang + k * math.pi / n
        rr = r if k % 2 == 0 else r * .84
        for j in (-.32, .32):
            aa = a0 + j * math.pi / n; pts.append((cx + math.cos(aa) * rr, cy + math.sin(aa) * rr))
    d.polygon(pts, fill=col, outline=out)
    d.ellipse([cx - r * .62, cy - r * .62, cx + r * .62, cy + r * .62], outline=mix(col, (0, 0, 0), .3), width=4)
    d.ellipse([cx - r * hole, cy - r * hole, cx + r * hole, cy + r * hole], fill=(20, 24, 32), outline=out, width=3)


def engine4(d, injector=True, tach=False):
    x0, y0, x1, y1 = 150, 380, 570, 720
    d.rectangle([x0, y0, x1, y1], fill=(46, 52, 66), outline=STEEL_L, width=5)
    d.rectangle([x0 + 10, y0 - 70, x1 - 10, y0], fill=(70, 76, 92), outline=STEEL_L, width=4)
    for i in range(4):
        bx = x0 + 52 + i * 105
        d.rectangle([bx - 40, y0 + 20, bx + 40, y1 - 60], fill=(22, 26, 34), outline=STEEL, width=3)
        py = y0 + 60 + [0, 90, 90, 0][i]
        if i in (0, 3): d.rectangle([bx - 36, y0 + 22, bx + 36, py], fill=(255, 150, 60) if i == 0 else (22, 26, 34))
        d.rectangle([bx - 36, py, bx + 36, py + 60], fill=STEEL_L, outline=WHITE, width=2)
        for k in range(3): d.line([(bx - 36, py + 10 + k * 9), (bx + 36, py + 10 + k * 9)], fill=STEEL_D, width=2)
        d.line([(bx, py + 60), (bx + (20 if i % 2 else -20), y1 - 30)], fill=STEEL, width=12)
        if injector:
            d.rectangle([bx - 8, y0 - 90, bx + 8, y0 + 18], fill=(170, 176, 190), outline=WHITE, width=2)
            if i == 0:
                for k in range(5):
                    a = math.pi / 2 + (k - 2) * .28; d.line([(bx, y0 + 20), (bx + math.cos(a) * 44, y0 + 20 + math.sin(a) * 44)], fill=TEAL_L, width=4)
        else:
            d.rectangle([bx - 10, y0 - 100, bx + 10, y0 + 10], fill=(230, 230, 236), outline=STEEL_D, width=2)
            if i == 0:
                for k in range(6):
                    a = k * 1.05; d.line([(bx, y0 + 18), (bx + math.cos(a) * 22, y0 + 18 + math.sin(a) * 22)], fill=(200, 230, 255), width=3)
    d.ellipse([CX - 70, y1 - 60, CX + 70, y1 + 80], outline=STEEL_L, width=8, fill=(30, 34, 44))
    # turbo / tako
    if tach:
        gx, gy, gr = 575, 660, 82; f = ImageFont.truetype(FONT, 18)
        d.ellipse([gx-gr, gy-gr, gx+gr, gy+gr], fill=(230, 232, 238), outline=STEEL_D, width=5)
        for v in range(8):
            if v == 7: pass
            a = math.radians(135 + v * 270 / 7); c = RED if v >= 6 else (30, 34, 44)
            d.line([(gx+math.cos(a)*(gr-8), gy+math.sin(a)*(gr-8)), (gx+math.cos(a)*(gr-22), gy+math.sin(a)*(gr-22))], fill=c, width=4)
            d.text((gx+math.cos(a)*(gr-38)-5, gy+math.sin(a)*(gr-38)-9), str(v), font=f, fill=c)
        d.arc([gx-gr+8, gy-gr+8, gx+gr-8, gy+gr-8], 135+270*6/7, 405, fill=RED, width=7)
        a = math.radians(135 + 1.5 * 270 / 7); d.line([(gx, gy), (gx+math.cos(a)*(gr-26), gy+math.sin(a)*(gr-26))], fill=ORANGE, width=6)
        d.ellipse([gx-9, gy-9, gx+9, gy+9], fill=(30, 34, 44)); d.text((gx-22, gy+30), 'x1000', font=ImageFont.truetype(FONT, 14), fill=(30, 34, 44))
    else:
        d.ellipse([500, 640, 640, 780], fill=(120, 126, 140), outline=WHITE, width=4)
        for k in range(8):
            a = k * .785 + .3; d.line([(570, 710), (570 + math.cos(a) * 60, 710 + math.sin(a) * 60)], fill=STEEL_D, width=5)


def abs_wheel(d):
    R = 260
    d.ellipse([CX - R, CY - R, CX + R, CY + R], fill=(24, 26, 32), outline=(70, 74, 84), width=6)
    d.ellipse([CX - R * .7, CY - R * .7, CX + R * .7, CY + R * .7], fill=(150, 156, 170), outline=WHITE, width=4)
    d.ellipse([CX - R * .58, CY - R * .58, CX + R * .58, CY + R * .58], fill=(70, 74, 86))
    for k in range(5):
        a = k * 1.2566 + .3
        d.line([(CX + math.cos(a) * R * .2, CY + math.sin(a) * R * .2), (CX + math.cos(a) * R * .64, CY + math.sin(a) * R * .64)], fill=(200, 204, 214), width=26)
    # kaliper
    d.pieslice([CX - R * .66, CY - R * .66, CX + R * .66, CY + R * .66], 200, 250, fill=(220, 40, 40), outline=(255, 140, 130), width=3)
    # dişli halka
    for k in range(30):
        a = k * math.pi / 15; d.line([(CX + math.cos(a) * R * .2, CY + math.sin(a) * R * .2), (CX + math.cos(a) * R * .3, CY + math.sin(a) * R * .3)], fill=TEAL_L, width=8)
    d.ellipse([CX - R * .2, CY - R * .2, CX + R * .2, CY + R * .2], fill=(30, 40, 56), outline=TEAL, width=4)
    sa = -1.0; tip = (CX + math.cos(sa) * R * .36, CY + math.sin(sa) * R * .36); out = (CX + math.cos(sa) * R * 1.15, CY + math.sin(sa) * R * 1.15)
    d.line([tip, out], fill=STEEL_L, width=22); d.line([tip, (tip[0] + math.cos(sa) * 18, tip[1] + math.sin(sa) * 18)], fill=ORANGE, width=24)
    for k in range(3):
        r = R * 1.06 + k * 24; d.arc([CX - r, CY - r, CX + r, CY + r], 120 + k * 8, 240 - k * 8, fill=mix(ORANGE, BG, k * .25), width=5)


def clio_gears(d):
    gear(d, 270, 470, 170, 22, .1, (150, 156, 170), WHITE)
    gear(d, 480, 650, 120, 16, .25, (190, 120, 60), (255, 200, 150))
    d.rectangle([440, 300, 600, 340], fill=ORANGE, outline=ORANGE_L, width=3)
    d.rectangle([520, 300, 548, 560], fill=ORANGE, outline=ORANGE_L, width=3)
    d.ellipse([400, 560, 560, 740], outline=TEAL_L, width=8)


def subject(im, key):
    d = ImageDraw.Draw(im)
    if key == 'linea': engine4(d, injector=True)
    elif key == 'egea': engine4(d, injector=False, tach=True)
    elif key == 'clio': clio_gears(d)
    elif key == 'abs': abs_wheel(d)
    elif key == 'grizzly': paste_sprite(im, 'griz_front.png', CX, CY + 10, 600)
    elif key == 'togg': paste_sprite(im, 'togg_front.png', CX, CY + 10, 600)
    elif key == 'kombi': KP.kombi(im, CX, CY - 40, .78, 1.0, xray=1., flame=1, pump=True)
    elif key == 'lastik':
        LS.tire(im, CX - 20, CY + 30, 250, 0, squash=.9)
        dd = ImageDraw.Draw(im); LS.pgauge(dd, 590, 330, 85, 1.8); LS.tpms(dd, 150, 330, 48, (255, 176, 40))
    elif key == 'kislastik':
        dd = ImageDraw.Draw(im); dd.rectangle([60, 760, 660, 800], fill=WS.SNOWC)
        LS.tire(im, CX, CY + 20, 240, 0, squash=.1)
        dd = ImageDraw.Draw(im); WS.mountain(dd, 600, 330, 70, (190, 230, 250))
        WS.snow(dd, 1.3, .7)
    elif key == 'antifriz':
        im2, _ = FZ.block(im, CX - 20, CY + 60, .66, ice=0, crack=0, fluid=FZ.COOL, t=.3)
        im.paste(im2)
        dd = ImageDraw.Draw(im); LS.thermo(dd, 615, 330, 180, -20)
        for k in range(6):
            an = k * math.pi / 3; dd.line([(140, 330), (140 + math.cos(an) * 46, 330 + math.sin(an) * 46)], fill=(190, 230, 250), width=7)
    elif key == 'bugu':
        tmp = Image.fromarray(E.bg(1.0, (0, 0)).copy()); td = ImageDraw.Draw(tmp); BZ.outside(td, .5)
        ta = np.array(tmp); BZ.fog(ta, 1.0, clear=.45)
        crop = Image.fromarray(ta).crop((30, 190, 690, 830)).resize((440, 427), Image.NEAREST)
        mk = Image.fromarray((BZ.WS_MASK[190:830, 30:690] * 255).astype(np.uint8)).resize((440, 427), Image.NEAREST)
        im.paste(crop, (140, 300), mk)
        dd = ImageDraw.Draw(im); dd.polygon([(140 + 80, 300), (140 + 360, 300), (580, 727), (140, 727)], outline=STEEL_L)
        dd.line([(213, 300), (507, 300), (580, 727), (140, 727), (213, 300)], fill=STEEL_L, width=6)
        BZ.panel_icons(dd, 360, 790, .55, False, True, True)
    elif key == 'dpf':
        a2 = np.array(im); E.radial_glow(a2, CX, CY + 40, 300, mix(BG, (120, 50, 10), .6), .7); im.paste(Image.fromarray(a2))
        dd = ImageDraw.Draw(im)
        DZ.canister(dd, 160, 420, 540, 720, 1., 400, 1.3)
        LS.thermo(dd, 610, 300, 200, 30)
    elif key == 'matkap3d':
        paste_sprite(im, '/home/claude/kapak/matkap3d_sprite.png', CX, CY - 5, 590)
    elif key == 'debriyaj3d':
        paste_sprite(im, '/home/claude/kapak/debriyaj3d_sprite.png', CX, CY - 15, 440)
    elif key == 'abs3d':
        paste_sprite(im, '/home/claude/kapak/abs3d_sprite.png', CX, CY - 15, 430)
    elif key == 'hibrit3d':
        paste_sprite(im, '/home/claude/kapak/hibrit3d_sprite.png', CX, CY - 25, 450)
    elif key == 'lpg3d':
        paste_sprite(im, '/home/claude/kapak/lpg3d_sprite.png', CX, CY - 10, 330)
    elif key == 'donma3d':
        paste_sprite(im, '/home/claude/kapak/donma3d_sprite.png', CX, CY - 20, 430)
    elif key == 'enjektor3d':
        paste_sprite(im, '/home/claude/kapak/enjektor3d_sprite.png', CX, CY - 5, 400)
    elif key == 'turbo3d':
        paste_sprite(im, '/home/claude/kapak/turbo3d_sprite.png', CX, CY - 20, 640)
    elif key == 'p407':
        paste_sprite(im, '/home/claude/p407/spr/front.png', CX, CY + 20, 600)
    elif key == 'volan':
        a2 = np.array(im); E.radial_glow(a2, CX, CY, 320, mix(BG, (120, 50, 10), .5), .6); im.paste(Image.fromarray(a2))
        dd = ImageDraw.Draw(im)
        VZ.dmf(dd, CX, CY, 260, 12, 24, 0, grease=.6, wear=.5, crack=True)
        for k in range(3):
            r = 290 + k * 34; dd.arc([CX - r, CY - r, CX + r, CY + r], 205, 335, fill=mix(ORANGE, BG, .2 + k * .25), width=6)
    elif key == 'dct':
        a2 = np.array(im); E.radial_glow(a2, CX - 180, CY, 260, mix(BG, (120, 50, 10), .6), .7); im.paste(Image.fromarray(a2))
        dd = ImageDraw.Draw(im)
        EZ.dct(dd, CX, CY - 20, .95, 1.3, act=1, pre=2, k1=1, heat=.7, shake=0)
    elif key == 'egr':
        a2 = np.array(im); E.radial_glow(a2, CX, CY, 300, mix(BG, (70, 50, 20), .6), .7); im.paste(Image.fromarray(a2))
        dd = ImageDraw.Draw(im)
        GZ.egr_valve(dd, CX, CY + 130, .95, 1.0, op=.35, soot=.75, oil=.6, target=.8)
        for k in range(14):
            rr = random.Random(k); q = rr.random()
            x = CX + 220 + q * 160 + rr.uniform(-20, 20); y = CY + 80 - q * 260; r = 10 + 24 * q
            dd.ellipse([x - r, y - r, x + r, y + r], fill=mix((22, 22, 26), BG, q * .6))
    elif key == 'aku':
        AS.battery(im, CX - 30, CY + 20, .95, 1.0, charge=.4)
        AS.thermo(ImageDraw.Draw(im), 640, 360, 300, -12)


def cover(no, key, title, q, cat='OTOMOBİL'):
    a = base(); im = Image.fromarray(a); d = ImageDraw.Draw(im)
    frame_ring(d)
    subject(im, key)
    a = E.post_art(np.array(im))
    ui = Image.new('RGBA', (360, 640), (0, 0, 0, 0)); ud = ImageDraw.Draw(ui); ud.fontmode = '1'
    # üst şerit
    ud.rectangle([16, 92, 132, 116], fill=(7, 19, 34, 245), outline=A(TEAL_L)); ud.text((26, 97), 'İÇİNİ GÖR', font=F14, fill=A(TEAL_L))
    ud.rectangle([284, 92, 344, 116], fill=A(ORANGE)); ud.text((294, 96), f'#{no:02d}', font=F16, fill=A(BG))
    # başlık bloğu
    ud.rectangle([0, 418, 360, 534], fill=(7, 19, 34, 235))
    ud.rectangle([0, 418, 360, 421], fill=A(ORANGE))
    tw_ = ud.textlength(title, font=FB); ud.text(((360 - tw_) / 2, 428), title, font=FB, fill=A(ORANGE))
    qw = ud.textlength(q, font=FQ); ud.text(((360 - qw) / 2, 478), q, font=FQ, fill=A(WHITE))
    ud.rectangle([140, 506, 220, 508], fill=A(TEAL))
    sw = ud.textlength(cat + ' · NASIL ÇALIŞIR?', font=FS); ud.text(((360 - sw) / 2, 514), cat + ' · NASIL ÇALIŞIR?', font=FS, fill=A(STEEL_L))
    hw = ud.textlength('@icinigor8bit', font=FS); ud.text(((360 - hw) / 2, 552), '@icinigor8bit', font=FS, fill=A(TEAL_L))
    u = np.array(ui.resize((720, 1280), Image.NEAREST)); out = np.where(u[..., 3:4] > 0, u[..., :3], a)
    out[3::4] = (out[3::4] * .9).astype(np.uint8)
    big = Image.fromarray(out).resize((1440, 2560), Image.NEAREST)
    return big


COVERS = [
    (1, 'linea', '1.3 MULTIJET', 'NEDEN YILIN MOTORU?'),
    (2, 'egea', 'EGEA 1.4 FIRE', 'YOKUŞTA NEDEN GİTMİYOR?'),
    (3, 'clio', 'CLIO ŞANZIMAN', 'VİTES DEĞİŞİNCE NE OLUR?'),
    (4, 'abs', 'ABS', 'PEDAL NEDEN TİTRER?'),
    (5, 'grizzly', 'FIAT GRIZZLY', 'YENİ EGEA MI?'),
    (6, 'kombi', 'KOMBİ', 'BASINÇ NEDEN DÜŞER?', 'EV'),
    (7, 'togg', 'TOGG T10X', 'KIŞIN MENZİL NEDEN DÜŞER?'),
    (8, 'aku', 'AKÜ', 'SOĞUKTA NEDEN BİTER?'),
    (9, 'lastik', 'LASTİK BASINCI', 'SOĞUKTA NEDEN DÜŞER?'),
    (10, 'kislastik', 'KIŞ LASTİĞİ', 'KARDA NASIL TUTAR?'),
    (11, 'antifriz', 'ANTİFRİZ', 'MOTORU NASIL KORUR?'),
    (12, 'dpf', 'DPF', 'NEDEN TIKANIR?'),
]

if __name__ == '__main__':
    import os; os.makedirs('out', exist_ok=True)
    thumbs = []
    for c in COVERS:
        im = cover(*c); fn = f'out/kapak_{c[0]:02d}_{c[1]}.jpg'; im.convert('RGB').save(fn, quality=92)
        thumbs.append(im.crop((0, 320, 1440, 2240)).resize((240, 320)))
    S = Image.new('RGB', (240 * 3 + 4, 320 * 3 + 4), (255, 255, 255))
    for i, t in enumerate(sorted(range(8), reverse=True)):
        th = thumbs[t]; S.paste(th, ((i % 3) * 242, (i // 3) * 322))
    S.save('out/profil_izgarasi_onizleme.jpg', quality=90)
    print('ok')
