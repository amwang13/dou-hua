"""Dou Hua's icon: a fluffy white bichon running on a neon synthwave grid (cyberpunk), in the macOS rounded-square shape.
  python make_icon.py OUT.png            one 1024 px still (the app icon)
  python make_icon.py --frames DIR [N]   N frames (default 12) of one running stride, 512 px, for the animated Dock icon
Everything is drawn here with Pillow; no outside artwork."""
import math
import os
import random
import sys

import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter

STYLE = "neon"              # "neon" (synthwave grid) or "sky" (blue sky, clouds, hills, grass)
PHOTO = None                # (RGBA cut-out, "full" | "bust") when the icon is made from a photo
CYAN = (0, 236, 255)
MAGENTA = (255, 46, 200)
VIOLET = (130, 70, 255)
ORANGE = (255, 150, 60)


def lerp(a, b, t):
    return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))


INK = (34, 44, 96)


def sky_scene(W, U, t, yy):
    """A bright game-style day: blue sky, puffy outlined clouds, round green hills, grass over brick-patterned dirt.
    The ground pattern moves left by exactly one brick per loop, so the animation repeats seamlessly."""
    k = np.clip(yy / 0.82, 0, 1)[..., None]
    arr = np.array([86, 146, 250], np.float32) * (1 - k) + np.array([170, 214, 255], np.float32) * k
    img = Image.fromarray(arr.astype(np.uint8), "RGB")
    d = ImageDraw.Draw(img)
    ow = U(0.007)

    def cloud(cx, cy, sc):
        parts = [(-0.075, 0.012, 0.042), (-0.03, -0.012, 0.055), (0.03, -0.022, 0.062), (0.08, 0.008, 0.045)]
        base = [U(cx - 0.11 * sc), U(cy + 0.0), U(cx + 0.12 * sc), U(cy + 0.05 * sc)]
        for ox, oy, r in parts:
            d.ellipse([U(cx + (ox - r) * sc) - ow, U(cy + (oy - r) * sc) - ow, U(cx + (ox + r) * sc) + ow, U(cy + (oy + r) * sc) + ow], fill=INK)
        d.rounded_rectangle([base[0] - ow, base[1] - ow, base[2] + ow, base[3] + ow], radius=U(0.025 * sc) + ow, fill=INK)
        for ox, oy, r in parts:
            d.ellipse([U(cx + (ox - r) * sc), U(cy + (oy - r) * sc), U(cx + (ox + r) * sc), U(cy + (oy + r) * sc)], fill=(255, 255, 255))
        d.rounded_rectangle(base, radius=U(0.025 * sc), fill=(255, 255, 255))
        d.rounded_rectangle([base[0] + U(0.01), U(cy + 0.028 * sc), base[2] - U(0.01), base[3] - U(0.006)], radius=U(0.01), fill=(214, 232, 255))

    drift = 0.012 * math.sin(2 * math.pi * t)
    cloud(0.27 + drift, 0.25, 0.95)
    cloud(0.80 - drift, 0.22, 0.7)

    gy = 0.79                                    # ground line
    def hill(cx, top, r, col, dot):
        d.ellipse([U(cx - r) - ow, U(top) - ow, U(cx + r) + ow, U(top + 2 * r) + ow], fill=INK)
        d.ellipse([U(cx - r), U(top), U(cx + r), U(top + 2 * r)], fill=col)
        for dx_, dy_ in ((-0.05, 0.06), (0.04, 0.09), (-0.01, 0.13)):
            d.ellipse([U(cx + dx_ - 0.012), U(top + dy_ - 0.02), U(cx + dx_ + 0.012), U(top + dy_ + 0.02)], fill=dot)
    hill(0.16, 0.52, 0.24, (84, 186, 74), (48, 140, 52))
    hill(0.88, 0.62, 0.16, (104, 200, 86), (60, 150, 60))

    bw = 0.10                                    # brick width; the ground slides one brick per loop
    off = -t * bw
    d.rectangle([0, U(gy), W, W], fill=(206, 116, 58))
    row_h = 0.045
    for r_ in range(6):
        y = gy + 0.04 + r_ * row_h
        d.line([(0, U(y)), (W, U(y))], fill=(150, 72, 34), width=int(U(0.004)))
        sh = (bw / 2) * (r_ % 2)
        x = off + sh - bw
        while x < 1.1:
            d.line([(U(x), U(y)), (U(x), U(y + row_h))], fill=(150, 72, 34), width=int(U(0.004)))
            x += bw
    d.rectangle([0, U(gy - 0.004), W, U(gy + 0.04)], fill=(96, 204, 72))          # grass band
    x = off - bw
    while x < 1.1:                                                                  # scalloped grass edge
        for j in range(2):
            cx_ = x + j * bw / 2 + bw / 4
            d.ellipse([U(cx_ - bw / 4), U(gy + 0.022), U(cx_ + bw / 4), U(gy + 0.058)], fill=(96, 204, 72))
        x += bw
    d.line([(0, U(gy - 0.004)), (W, U(gy - 0.004))], fill=INK, width=int(ow))
    return img


def render(size, t):
    SS = 2
    W = size * SS
    U = lambda v: v * W                     # unit → pixels
    inset, rad = 0.0977 * W, 0.18 * W

    # ---------------------------------------------------------------- background: night sky, sun, grid floor
    yy, xx = np.mgrid[0:W, 0:W].astype(np.float32) / W
    if STYLE == "sky":
        img = sky_scene(W, U, t, yy)
    else:
        k = np.clip(yy * 1.1, 0, 1)[..., None]
        sky = np.array([10, 8, 34], np.float32) * (1 - k) + np.array([52, 10, 70], np.float32) * k
        img = Image.fromarray(np.clip(sky, 0, 255).astype(np.uint8), "RGB")
        hz = 0.70
        # synthwave sun: gradient disc with slats, behind the dog
        sun = Image.new("RGB", (W, W), 0)
        sd = ImageDraw.Draw(sun)
        scx, scy, sr = 0.40, 0.50, 0.25
        for i in range(int(U(2 * sr))):
            y = U(scy - sr) + i
            f = i / U(2 * sr)
            half = math.sqrt(max(0.0, U(sr) ** 2 - (y - U(scy)) ** 2))
            if f > 0.45 and int((y - U(scy)) / (0.022 * W)) % 2 == 1 and f < 0.97:
                continue                         # slats in the lower half
            sd.line([(U(scx) - half, y), (U(scx) + half, y)], fill=lerp(ORANGE, MAGENTA, f))
        smask = Image.new("L", (W, W), 0)
        ImageDraw.Draw(smask).rectangle([0, 0, W, U(hz)], fill=255)
        sun = Image.composite(sun, Image.new("RGB", (W, W), 0), smask)
        img = ImageChops.screen(img, sun.filter(ImageFilter.GaussianBlur(0.03 * W)))
        img = ImageChops.screen(img, Image.blend(Image.new("RGB", (W, W), 0), sun, 0.85))

        # floor: dark, with a scrolling perspective grid (lines move toward the viewer as the dog runs)
        floor = Image.new("RGB", (W, W), 0)
        fd = ImageDraw.Draw(floor)
        fd.rectangle([0, U(hz), W, W], fill=(14, 4, 26))
        for i in range(14):
            f = ((i + t) / 14)
            y = U(hz) + (W - U(hz)) * f ** 2.2
            fd.line([(0, y), (W, y)], fill=lerp(VIOLET, MAGENTA, f), width=max(1, int(0.003 * W * (0.4 + f))))
        for i in range(-16, 17):
            fd.line([(U(0.5) + i * U(0.02), U(hz)), (U(0.5) + i * U(0.2), W)], fill=VIOLET, width=max(1, int(0.002 * W)))
        fmask = Image.new("L", (W, W), 0)
        ImageDraw.Draw(fmask).rectangle([0, U(hz), W, W], fill=255)
        img = Image.composite(ImageChops.screen(floor, Image.new("RGB", (W, W), 0)), img, fmask)
        hl = Image.new("RGB", (W, W), 0)
        ImageDraw.Draw(hl).line([(0, U(hz)), (W, U(hz))], fill=MAGENTA, width=int(0.004 * W))
        img = ImageChops.screen(img, hl.filter(ImageFilter.GaussianBlur(0.008 * W)))
        img = ImageChops.screen(img, hl)

        # speed streaks behind the dog
        st = Image.new("RGB", (W, W), 0)
        sdraw = ImageDraw.Draw(st)
        rnd = random.Random(7)
        for j in range(7):
            y = U(0.36 + 0.05 * j + rnd.uniform(-0.01, 0.01))
            x1 = U(0.30 - 0.03 * (j % 3)) - ((t * 0.5 + j * 0.37) % 1) * U(0.10)
            ln = U(0.10 + 0.08 * rnd.random())
            sdraw.line([(x1 - ln, y), (x1, y)], fill=CYAN if j % 2 else MAGENTA, width=int(0.006 * W))
        img = ImageChops.screen(img, st.filter(ImageFilter.GaussianBlur(0.006 * W)))
        img = ImageChops.screen(img, st)

    gcol = Image.fromarray(np.dstack([
        (MAGENTA[0] * (1 - xx) + CYAN[0] * xx), (MAGENTA[1] * (1 - xx) + CYAN[1] * xx), (MAGENTA[2] * (1 - xx) + CYAN[2] * xx)
    ]).astype(np.uint8), "RGB")
    black = Image.new("RGB", (W, W), 0)
    if PHOTO is not None:
        # ------------------------------------------------------------ a cut-out photo: hops, tilts its head, glows
        cut, mode = PHOTO
        hop = abs(math.sin(math.pi * 2 * t))                   # two hops per loop
        if mode == "bust":
            hgt, bottom, cx = 0.80, 0.93, 0.5
        else:
            hgt, bottom, cx = 0.68, (0.803 if STYLE == "sky" else 0.875), 0.5
        sc = U(hgt) / cut.size[1]
        pw, phh = int(cut.size[0] * sc), int(cut.size[1] * sc * (1 - 0.025 * (1 - hop)))   # a little squash on landing
        pc = cut.resize((pw, phh), Image.LANCZOS).rotate(3.0 * math.sin(2 * math.pi * t), resample=Image.BICUBIC, expand=True,
                                                         center=(pw / 2, phh))
        x0 = int(U(cx) - pc.size[0] / 2)
        y0 = int(U(bottom) - pc.size[1] - U(0.035 if mode != "bust" else 0.02) * hop)
        layer = Image.new("RGBA", (W, W), (0, 0, 0, 0))
        layer.paste(pc, (x0, y0), pc)
        al = layer.split()[3]
        if mode != "bust":
            shd = Image.new("L", (W, W), 0)
            sw = U(0.17) * (1 - 0.25 * hop)
            ImageDraw.Draw(shd).ellipse([U(cx) - sw, U(bottom) - U(0.018), U(cx) + sw, U(bottom) + U(0.018)], fill=int(170 - 70 * hop))
            img = Image.composite(Image.new("RGB", (W, W), (5, 0, 15) if STYLE != "sky" else (40, 110, 40)), img, shd.filter(ImageFilter.GaussianBlur(0.012 * W)))
        if STYLE == "sky":
            sticker = al.filter(ImageFilter.MaxFilter(int(0.016 * W) // 2 * 2 + 1)).filter(ImageFilter.GaussianBlur(0.0015 * W))
            drop = sticker.filter(ImageFilter.GaussianBlur(0.012 * W)).point(lambda v: v * 0.35)
            img = Image.composite(Image.new("RGB", (W, W), (20, 40, 90)), img, ImageChops.offset(drop, int(0.006 * W), int(0.01 * W)))
            img = Image.composite(Image.new("RGB", (W, W), (255, 255, 255)), img, sticker)
            img.paste(layer.convert("RGB"), mask=al)
        else:
            pulse = 0.75 + 0.25 * math.sin(2 * math.pi * t)
            img = ImageChops.screen(img, Image.composite(gcol, black, al.filter(ImageFilter.GaussianBlur(0.035 * W)).point(lambda v: v * pulse)))
            img.paste(layer.convert("RGB"), mask=al)
            rimm = ImageChops.subtract(al.filter(ImageFilter.MaxFilter(int(0.007 * W) // 2 * 2 + 1)), al)
            img = ImageChops.screen(img, Image.composite(gcol, black, rimm.filter(ImageFilter.GaussianBlur(0.002 * W))))
            img = ImageChops.screen(img, Image.composite(gcol, black, rimm.filter(ImageFilter.GaussianBlur(0.01 * W)).point(lambda v: v * pulse)))
    else:
        # ---------------------------------------------------------------- the bichon (drawn at full size, then scaled into place)
        ph = 2 * math.pi * t
        bob = -0.016 * abs(math.sin(ph))          # up in mid-stride

        def blob(d, cx, cy, r, fill=255):
            d.ellipse([U(cx - r), U(cy - r), U(cx + r), U(cy + r)], fill=fill)

        def fluff_ring(d, cx, cy, rx, ry, r, n, seed, fill=255):
            rr = random.Random(seed)
            for i in range(n):
                a = 2 * math.pi * i / n + rr.uniform(-0.1, 0.1)
                blob(d, cx + rx * math.cos(a), cy + ry * math.sin(a), r * rr.uniform(0.85, 1.15), fill)

        def leg(d, x, y, ang, length, w, fill=255):
            ex, ey = x + length * math.sin(ang), y + length * math.cos(ang)
            for i in range(9):
                f = i / 8
                blob(d, x + (ex - x) * f, y + (ey - y) * f, w * (1.0 - 0.15 * f), fill)
            blob(d, ex + 0.006, ey - 0.002, w * 1.25, fill)     # pom-pom paw

        sh_x, sh_y = 0.56, 0.565 + bob
        hp_x, hp_y = 0.37, 0.565 + bob
        L, LW = 0.15, 0.027
        f_near, f_far = 0.70 * math.sin(ph), 0.70 * math.sin(ph - 0.8)
        b_near, b_far = -0.70 * math.sin(ph + 0.5), -0.70 * math.sin(ph - 0.3)
        hx, hy = 0.665, 0.33 + bob * 1.25            # a big cartoon head, turned toward the viewer
        HR = 0.13
        ef = 0.016 * math.sin(ph + 1.0)              # ears bounce with the stride

        far = Image.new("L", (W, W), 0)
        fdw = ImageDraw.Draw(far)
        leg(fdw, sh_x - 0.025, sh_y, f_far, L, LW)
        leg(fdw, hp_x + 0.025, hp_y, b_far, L, LW)

        body = Image.new("L", (W, W), 0)
        nd = ImageDraw.Draw(body)
        nd.ellipse([U(0.33), U(0.475 + bob), U(0.60), U(0.61 + bob)], fill=255)
        fluff_ring(nd, 0.465, 0.54 + bob, 0.12, 0.058, 0.034, 15, 1)
        blob(nd, 0.585, 0.53 + bob, 0.058)                                              # chest
        wag = 0.05 * math.sin(2 * ph)
        for i, (tx, ty, tr) in enumerate([(0.335, 0.49, 0.036), (0.31, 0.45, 0.035), (0.30, 0.405, 0.033), (0.318, 0.37, 0.03)]):
            blob(nd, tx + wag * (i / 3), ty + bob, tr)                                  # curled plume tail
        leg(nd, sh_x + 0.012, sh_y, f_near, L, LW)
        leg(nd, hp_x - 0.005, hp_y, b_near, L, LW)

        head = Image.new("L", (W, W), 0)
        hd = ImageDraw.Draw(head)
        blob(hd, hx, hy, HR)
        fluff_ring(hd, hx, hy, HR * 0.95, HR * 0.9, 0.04, 20, 2)

        ears = Image.new("L", (W, W), 0)
        ed = ImageDraw.Draw(ears)
        for sx, e_ in ((-1, ef), (1, -ef)):
            for j, (ox, oy, r) in enumerate([(0.118, 0.02, 0.046), (0.13, 0.065, 0.042), (0.128, 0.105, 0.034)]):
                blob(ed, hx + sx * ox, hy + oy + e_ * (1 + j * 0.6), r)

        def fur(mask, base, shade, seed, n=320):
            g = np.clip((yy - 0.2) / 0.55, 0, 1)[..., None]
            arr = np.array(base, np.float32) * (1 - g * 0.6) + np.array(shade, np.float32) * (g * 0.6)
            layer = Image.fromarray(arr.astype(np.uint8), "RGB")
            tex = Image.new("L", (W, W), 0)
            td = ImageDraw.Draw(tex)
            rr = random.Random(seed)
            for _ in range(n):
                x, y, r = rr.uniform(0.2, 0.9), rr.uniform(0.15, 0.8), rr.uniform(0.007, 0.013)
                td.arc([U(x - r), U(y - r), U(x + r), U(y + r)], rr.randint(0, 360), rr.randint(0, 360) + 140, fill=255, width=max(1, int(0.0022 * W)))
            tex = ImageChops.multiply(tex, mask.filter(ImageFilter.MinFilter(int(0.014 * W) // 2 * 2 + 1))).filter(ImageFilter.GaussianBlur(0.0012 * W))
            return Image.composite(Image.new("RGB", (W, W), lerp(shade, (160, 150, 200), 0.5)), layer, tex.point(lambda v: v * 0.16))

        INK = (48, 26, 86, 255)                     # cartoon outline colour
        def ring(mask, w):
            return ImageChops.subtract(mask.filter(ImageFilter.MaxFilter(int(w * W) // 2 * 2 + 1)), mask)

        dog = Image.new("RGBA", (W, W), (0, 0, 0, 0))
        def put(mask, base, shade, seed):
            dog.paste(INK, mask=ring(mask, 0.009))
            dog.paste(fur(mask, base, shade, seed), mask=mask)
        put(far, (214, 208, 240), (130, 115, 180), 5)
        put(body, (255, 255, 255), (205, 196, 236), 3)
        put(head, (255, 255, 255), (214, 206, 240), 4)
        put(ears, (252, 244, 240), (214, 196, 226), 6)

        d = ImageDraw.Draw(dog)
        # goggles pushed up on the forehead (the cyberpunk bit)
        gy = hy - 0.088
        d.arc([U(hx - HR * 0.98), U(gy - 0.06), U(hx + HR * 0.98), U(gy + 0.06)], 180, 360, fill=(30, 20, 60, 255), width=int(0.012 * W))
        lens = [[U(hx - 0.072), U(gy - 0.03), U(hx - 0.008), U(gy + 0.012)], [U(hx + 0.022), U(gy - 0.03), U(hx + 0.086), U(gy + 0.012)]]
        vis = Image.new("L", (W, W), 0)
        for bx in lens:
            d.rounded_rectangle(bx, radius=U(0.016), fill=(12, 34, 70, 255), outline=CYAN + (255,), width=int(0.006 * W))
            d.line([(bx[0] + U(0.012), bx[1] + U(0.012)), (bx[0] + U(0.03), bx[1] + U(0.012))], fill=(200, 255, 255, 255), width=int(0.005 * W))
            ImageDraw.Draw(vis).rounded_rectangle(bx, radius=U(0.016), fill=255)
        d.rounded_rectangle([U(hx - 0.010), U(gy - 0.016), U(hx + 0.024), U(gy - 0.002)], radius=U(0.005), fill=(30, 20, 60, 255))
        # big shiny eyes (a happy squint for one frame)
        ey = hy + 0.008
        blink = 0.70 <= t < 0.79
        for ex in (hx - 0.046, hx + 0.062):
            if blink:
                d.arc([U(ex - 0.024), U(ey - 0.012), U(ex + 0.024), U(ey + 0.026)], 200, 340, fill=INK, width=int(0.008 * W))
                continue
            d.ellipse([U(ex - 0.027), U(ey - 0.034), U(ex + 0.027), U(ey + 0.034)], fill=(26, 14, 48, 255))
            d.chord([U(ex - 0.022), U(ey - 0.006), U(ex + 0.022), U(ey + 0.030)], 0, 180, fill=(0, 170, 220, 255))   # cyan glow low in the eye
            d.ellipse([U(ex - 0.020), U(ey - 0.024), U(ex + 0.020), U(ey + 0.012)], fill=(26, 14, 48, 255))
            blob(d, ex - 0.009, ey - 0.014, 0.011, (255, 255, 255, 255))
            blob(d, ex + 0.010, ey + 0.012, 0.005, (255, 255, 255, 255))
        # blush
        bl = Image.new("RGBA", (W, W), (0, 0, 0, 0))
        bd = ImageDraw.Draw(bl)
        for cx_ in (hx - 0.088, hx + 0.104):
            bd.ellipse([U(cx_ - 0.026), U(hy + 0.042), U(cx_ + 0.026), U(hy + 0.066)], fill=(255, 120, 175, 150))
        dog = Image.alpha_composite(dog, bl.filter(ImageFilter.GaussianBlur(0.004 * W)))
        d = ImageDraw.Draw(dog)
        # nose, w-mouth, tongue
        nx, ny = hx + 0.008, hy + 0.045
        d.ellipse([U(nx - 0.02), U(ny - 0.014), U(nx + 0.02), U(ny + 0.013)], fill=(30, 18, 42, 255))
        blob(d, nx - 0.007, ny - 0.006, 0.005, (140, 130, 170, 255))
        tb = 0.008 * abs(math.sin(ph))
        d.chord([U(nx - 0.022), U(ny + 0.010), U(nx + 0.022), U(ny + 0.056 + tb)], 0, 180, fill=(70, 20, 50, 255))       # open mouth
        d.ellipse([U(nx - 0.013), U(ny + 0.030), U(nx + 0.013), U(ny + 0.064 + tb)], fill=(255, 105, 150, 255))         # tongue
        d.line([(U(nx), U(ny + 0.040)), (U(nx), U(ny + 0.056 + tb))], fill=(220, 70, 120, 255), width=int(0.003 * W))
        d.arc([U(nx - 0.034), U(ny - 0.004), U(nx), U(ny + 0.026)], 0, 160, fill=INK, width=int(0.005 * W))
        d.arc([U(nx), U(ny - 0.004), U(nx + 0.034), U(ny + 0.026)], 20, 180, fill=INK, width=int(0.005 * W))

        near = ImageChops.lighter(ImageChops.lighter(body, head), ears)

        # place it: scaled about the paws' line so it stands on the floor, centred in the frame
        s_, ax, ay, tx_, ty_ = 0.98, 0.56, 0.75, 0.52, 0.765
        def place(im, resample=Image.BICUBIC):
            a_ = 1 / s_
            return im.transform((W, W), Image.AFFINE, (a_, 0, U(ax) - a_ * U(tx_), 0, a_, U(ay) - a_ * U(ty_)), resample=resample)
        dog, sil, vis = place(dog), place(ImageChops.lighter(near, far)), place(vis)

        gcol = Image.fromarray(np.dstack([
            (MAGENTA[0] * (1 - xx) + CYAN[0] * xx), (MAGENTA[1] * (1 - xx) + CYAN[1] * xx), (MAGENTA[2] * (1 - xx) + CYAN[2] * xx)
        ]).astype(np.uint8), "RGB")
        black = Image.new("RGB", (W, W), 0)
        img = ImageChops.screen(img, Image.composite(gcol, black, sil.filter(ImageFilter.GaussianBlur(0.03 * W))))     # aura
        shd = Image.new("L", (W, W), 0)
        ImageDraw.Draw(shd).ellipse([U(0.30), U(0.745), U(0.78), U(0.785)], fill=int(160 - 400 * abs(bob)))
        img = Image.composite(Image.new("RGB", (W, W), (5, 0, 15)), img, shd.filter(ImageFilter.GaussianBlur(0.012 * W)))
        img.paste(dog.convert("RGB"), mask=dog.split()[3])
        rimm = ImageChops.subtract(sil.filter(ImageFilter.MaxFilter(int(0.008 * W) // 2 * 2 + 1)), sil)
        img = ImageChops.screen(img, Image.composite(gcol, black, rimm.filter(ImageFilter.GaussianBlur(0.002 * W))))
        img = ImageChops.screen(img, Image.composite(gcol, black, rimm.filter(ImageFilter.GaussianBlur(0.01 * W))))
        img = ImageChops.screen(img, Image.composite(Image.new("RGB", (W, W), CYAN), black, vis.filter(ImageFilter.GaussianBlur(0.012 * W)).point(lambda v: v * 0.8)))

    # scanlines
    arr = np.asarray(img).astype(np.float32)
    if STYLE != "sky":
        arr[:: max(2, int(0.006 * W))] *= 0.86
    img = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), "RGB")

    # rounded square, neon rim, drop shadow
    mask = Image.new("L", (W, W), 0)
    ImageDraw.Draw(mask).rounded_rectangle([inset, inset, W - inset, W - inset], radius=rad, fill=255)
    edge = Image.new("L", (W, W), 0)
    ImageDraw.Draw(edge).rounded_rectangle([inset, inset, W - inset, W - inset], radius=rad, outline=255, width=int(0.005 * W))
    if STYLE != "sky":
        img = ImageChops.screen(img, Image.composite(gcol, black, edge.point(lambda v: v * 0.6)))
    out = Image.new("RGBA", (W, W), (0, 0, 0, 0))
    out.paste(img, mask=mask)
    sh = Image.new("RGBA", (W, W), (0, 0, 0, 0))
    sh.paste((0, 0, 0, 110), (0, int(0.01 * W)), mask.filter(ImageFilter.GaussianBlur(0.014 * W)))
    return Image.alpha_composite(sh, out).resize((size, size), Image.LANCZOS)


def load_photo(path, mode):
    """A photo with its subject already cut out (RGBA PNG), trimmed to the subject; 'bust' keeps head and chest."""
    im = Image.open(path).convert("RGBA")
    im = im.crop(im.split()[3].point(lambda v: 255 if v > 40 else 0).getbbox())
    if mode == "bust":                       # head and chest (the tail stays whole), cut off below the chest
        im = im.crop((0, 0, im.size[0], int(im.size[1] * 0.80)))
    return im


if __name__ == "__main__":
    args = sys.argv[1:]
    if "--style" in args:
        i = args.index("--style"); STYLE = args[i + 1]; del args[i:i + 2]
    if "--photo" in args:
        i = args.index("--photo"); PHOTO = (load_photo(args[i + 1], args[i + 2]), args[i + 2]); del args[i:i + 3]
    sys.argv = [sys.argv[0]] + args
    if len(sys.argv) >= 3 and sys.argv[1] == "--frames":
        d, n = sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 12
        os.makedirs(d, exist_ok=True)
        for i in range(n):
            render(512, i / n).save(os.path.join(d, f"f{i:02d}.png"))
    else:
        render(1024, 0.0 if PHOTO is not None else 0.15).save(sys.argv[1] if len(sys.argv) > 1 else "icon.png")
