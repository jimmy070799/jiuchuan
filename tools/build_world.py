import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from jc import *
reset(7)
R = random.Random(21)
# role parts are grey (the game tints them); "own" parts carry their final colours.
def quad(a, b, c, d): return raw([a, b, c, d], [(0, 1, 2, 3)])
def panel(w, h, at, ry=0, d=.03):             # thin box without a back face
    x, y = w / 2, h / 2; o = raw([(-x, -y, 0), (x, -y, 0), (x, y, 0), (-x, y, 0), (-x, -y, d), (x, -y, d), (x, y, d), (-x, y, d)], [(4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]); return move(o, at, ry)
class Bld:
    def __init__(s, name): s.n = name; s.r = {}
    def add(s, role, *o): s.r.setdefault(role, []).extend(o)
    def done(s, dist=.9, strength=.7):
        for role, o in s.r.items(): part(s.n + '.' + role, o, 40, SHADE.get(role), strength, dist, group=s.n, rays=16)
SHADE = {'roof': lambda x, y, z, nx, ny, nz: [.55 if ny < -.1 else .82 + .3 * ny] * 3}
def roof(B, W, D, H, y0, over=.9, curve=1.55, lift=.42, rib=.42, at=(0, 0), ends=True, role='roof'):
    W += over * 2; D += over * 2; sw = W < D
    if sw: W, D = D, W
    rg = max(0.0, (W - D) / 2 + D * .14)                   # ridge half length, a little longer than a pure hip
    k = (W / 2 - rg) / (D / 2)
    def Y(x, z):
        mx = max(0, abs(x) - rg) / (W / 2 - rg); mz = abs(z) / (D / 2); m = min(1, max(mx, mz)); q = min(mx, mz)
        return y0 + H * (1 - m) ** curve + lift * (q * m) ** 3
    T = lambda x, y, z: ((z if sw else x) + at[0], y, (x if sw else z) + at[1])
    n = 7; vs = []; fs = []
    # four slopes
    for side in range(4):
        cols = 10 if side < 2 else 6; b0 = len(vs)
        for i in range(n):
            m = i / (n - 1)
            for j in range(cols + 1):
                u = -1 + 2 * j / cols
                if side < 2: x = u * (rg + (W / 2 - rg) * m); z = (1 if side == 0 else -1) * D / 2 * m
                else: z = u * D / 2 * m; x = (1 if side == 2 else -1) * (rg + (W / 2 - rg) * m)
                vs.append(T(x, Y(x, z), z))
        for i in range(n - 1):
            for j in range(cols): a = b0 + i * (cols + 1) + j; fs.append((a, a + 1, a + cols + 2, a + cols + 1))
    top = raw(vs, fs); bm = bmesh.new(); bm.from_mesh(top.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=.004); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    if sum(f.normal.z for f in bm.faces) < 0: bmesh.ops.reverse_faces(bm, faces=bm.faces)
    bm.to_mesh(top.data); bm.free(); B.add(role, top)
    low = raw([(v[0], v[1] - .1, v[2]) for v in vs], [f[::-1] for f in fs]); B.add('wood', low)
    def ribs(line):                                   # half-round tile rows
        r = .062; v2 = []; f2 = []
        for i, (x, z) in enumerate(line):
            y = Y(x, z); d = (r, 0) if abs(line[0][0] - line[-1][0]) < 1e-6 else (0, r)
            v2 += [T(x - d[0], y - .01, z - d[1]), T(x, y + r * 1.15, z), T(x + d[0], y - .01, z + d[1])]
        for i in range(len(line) - 1):
            a = i * 3; f2 += [(a, a + 1, a + 4, a + 3), (a + 1, a + 2, a + 5, a + 4)]
        e = (len(line) - 1) * 3; f2.append((e, e + 1, e + 2)); return raw(v2, f2)
    c = int(W / rib); out = []
    for i in range(c):
        x = -W / 2 + (i + .5) * W / c; m0 = max(0, abs(x) - rg) / (W / 2 - rg)
        if m0 > .93: continue
        for s in (1, -1): out.append(ribs([(x, s * D / 2 * (m0 + (1.02 - m0) * t / 4)) for t in range(5)]))
    c = int(D / rib)
    for i in range(c):
        z = -D / 2 + (i + .5) * D / c; m0 = abs(z) / (D / 2)
        if m0 > .93: continue
        for s in (1, -1): out.append(ribs([(s * (rg + (W / 2 - rg) * (m0 + (1.02 - m0) * t / 4)), z) for t in range(5)]))
    for o in out: recalc_up(o)
    B.add(role, *out)
    # eave board, ridge and hip ridges with lifted tips
    for s in (1, -1):
        for a, b in (((lambda u: (u * W / 2, s * D / 2)), 10), ((lambda u: (s * W / 2, u * D / 2)), 7)):
            p = [a(-1 + 2 * i / b) for i in range(b + 1)]; B.add('wood', ribbon([T(x, Y(x, z) - .1, z) for x, z in p], .075, .02, (0, 1, 0)))
    B.add(role, tu([T(x, y0 + H + .1, 0) for x in (-rg - .05, -rg * .5, 0, rg * .5, rg + .05)], [.17, .15, .15, .15, .17], 6, .6))
    for sx in (1, -1):
        for sz in (1, -1):
            l = []
            for i in range(7): m = i / 6 * 1.04; x = sx * (rg + (W / 2 - rg) * m); z = sz * D / 2 * m; l.append(T(x, Y(x, z) + .05 + (.16 if i == 6 else 0), z))
            B.add(role, tu(l, [.1, .1, .1, .1, .1, .1, .035], 5))
        if ends and rg > .3: B.add(role, tu([T(sx * (rg - .02), y0 + H + .1, 0), T(sx * (rg + .14), y0 + H + .32, 0), T(sx * (rg + .06), y0 + H + .55, 0), T(sx * (rg - .12), y0 + H + .6, 0)], [.17, .15, .1, .03], 6, .5))
    return Y
def recalc_up(o):
    me = o.data
    if sum(p.normal.z * p.area for p in me.polygons) < 0: me.flip_normals()
def lattice(B, w, h, at, ry=0, nx=4, ny=4, paper=True):
    f = lambda px, py, pz: (at[0] + cos(ry) * px + sin(ry) * pz, at[1] + py, at[2] - sin(ry) * px + cos(ry) * pz)
    if paper: B.add('paper', panel(w, h, f(0, 0, 0), ry, .01))
    for i in range(nx + 1): B.add('wood', panel(.055 if i in (0, nx) else .03, h, f(-w / 2 + w * i / nx, 0, .01), ry, .035))
    for i in range(ny + 1): B.add('wood', panel(w + .04, .055 if i in (0, ny) else .03, f(0, -h / 2 + h * i / ny, .01), ry, .04))
def bracket(B, x, y, z, s=1): B.add('red', bx((.2 * s, .12 * s, .2 * s), (x, y - .3 * s, z)), bx((.62 * s, .1 * s, .13 * s), (x, y - .19 * s, z)), bx((.13 * s, .1 * s, .62 * s), (x, y - .19 * s, z)), bx((.92 * s, .09 * s, .14 * s), (x, y - .08 * s, z)))
def column(B, x, y0, y1, z, r=.13): B.add('red', loft([(x, y0, z, r * 1.05, r * 1.05), (x, (y0 + y1) / 2, z, r, r), (x, y1, z, r * .9, r * .9)], 8)); B.add('stone', loft([(x, y0 - .02, z, r * 1.7, r * 1.7), (x, y0 + .1, z, r * 1.6, r * 1.6), (x, y0 + .14, z, r * 1.05, r * 1.05)], 8))
def walls(B, W, H, D, y0, bays, front, back=True):
    B.add('wall', bx((W, H, D), (0, y0 + H / 2, 0)))
    for sz in (1, -1):
        for i in range(bays + 1): B.add('wood', panel(.13, H, (-W / 2 + W * i / bays, y0 + H / 2, sz * D / 2), 0 if sz > 0 else pi, .04))
        B.add('wood', panel(W + .1, .18, (0, y0 + H - .09, sz * D / 2), 0 if sz > 0 else pi, .05), panel(W + .1, .16, (0, y0 + .08, sz * D / 2), 0 if sz > 0 else pi, .05))
    for sx in (1, -1):
        for z in (-D / 2 + .05, 0, D / 2 - .05): B.add('wood', panel(.13, H, (sx * W / 2, y0 + H / 2, z), sx * pi / 2, .04))
        B.add('wood', panel(D, .18, (sx * W / 2, y0 + H - .09, 0), sx * pi / 2, .05), panel(D, .16, (sx * W / 2, y0 + .08, 0), sx * pi / 2, .05)); lattice(B, min(.8, D * .22), .75, (sx * (W / 2 + .01), y0 + H * .56, D * .25), sx * pi / 2, 3, 3)
    bw = W / bays
    for i, k in enumerate(front):
        x = -W / 2 + bw * (i + .5)
        if k == 'w': lattice(B, bw * .66, H * .42, (x, y0 + H * .56, D / 2 + .01), 0, 5, 4); B.add('wood', panel(bw * .72, .1, (x, y0 + H * .3, D / 2), 0, .1))
        if k == 'd':
            for s in (-1, 1): B.add('red', panel(bw * .36, H * .3, (x + s * bw * .185, y0 + H * .19, D / 2 + .01), 0, .05)); lattice(B, bw * .34, H * .44, (x + s * bw * .185, y0 + H * .57, D / 2 + .02), 0, 3, 4)
            B.add('gold', *[ba(.035, (x + s * .05, y0 + H * .36, D / 2 + .09), sub=1) for s in (-1, 1)])
def lantern(B, x, y, z, s=1):
    B.add('lamp', loft([(x, y + dy * s, z, r * s, r * s) for dy, r in ((-.2, .1), (-.13, .19), (0, .235), (.13, .19), (.2, .1))], 10))
    B.add('gold', *[loft([(x, y + d * s, z, .11 * s, .11 * s), (x, y + (d + .05) * s, z, .11 * s, .11 * s)], 8, cap=(True, True)) for d in (.19, -.24)], tu([(x, y - .24 * s, z), (x, y - .42 * s, z)], [.02 * s, .035 * s], 5)); B.add('wood', tu([(x, y + .24 * s, z), (x, y + .5 * s, z)], [.012, .012], 3))
def steps(B, w, z, h): B.add('stone', bx((w, h * .5, .5), (0, h * .25, z + .25)), bx((w, h, .26), (0, h * .5, z + .12)))
def plinth(B, W, D, h): B.add('stone', bx((W + .9, h, D + .9), (0, h / 2, .1), .0), bx((W + 1.04, .09, D + 1.04), (0, h - .03, .1)))
def house(name, W, D, H, bays, front, h=.25, RH=1.55, lamps=False):
    B = Bld(name); plinth(B, W, D, h); steps(B, 1.6, D / 2 + .5, h); walls(B, W, H, D, h, bays, front)
    for i in range(bays + 1):
        x = -W / 2 + W * i / bays; x += .1 if i == 0 else -.1 if i == bays else 0; column(B, x, h, h + H, D / 2 + .38); bracket(B, x, h + H + .08, D / 2 + .38, .75)
    B.add('red', bx((W + .3, .16, .12), (0, h + H - .28, D / 2 + .38))); roof(B, W, D, RH, h + H, .85); return B
house('house', 5.4, 3.6, 2.5, 3, 'wdw').done()
house('longhouse', 7.8, 3.6, 2.5, 5, 'wwdww').done()
B = house('shop', 5.4, 3.6, 2.5, 3, 'wdw')
for s in (-1, 1): lantern(B, s * 1.0, 2.05, 2.55)
B.add('wood', bx((1.5, .08, .7), (-1.75, .95, 2.75)), bx((1.4, .7, .5), (-1.75, .58, 2.72)), bx((1.5, .08, .7), (1.75, .95, 2.75)), bx((1.4, .7, .5), (1.75, .58, 2.72)))
for i, (x, c) in enumerate(((-2.2, 0), (-1.75, 1), (-1.35, 0), (1.35, 1), (1.8, 0), (2.2, 1))): B.add('gold' if c else 'clay', loft([(x, .99, 2.75, .09, .09), (x, 1.1, 2.75, .14, .14), (x, 1.22, 2.75, .08, .08), (x, 1.27, 2.75, .1, .1)], 8, cap=(False, True)))
for s in (-1, 1): B.add('cloth', *[ribbon([(s * 1.75 + dx, 2.36, 2.2), (s * 1.75 + dx, 2.2, 2.75), (s * 1.75 + dx, 1.96, 3.2), (s * 1.75 + dx, 1.8, 3.22)], .165, .008) for dx in (-.66, -.33, 0, .33, .66)]); B.add('wood', *[tu([(s * 1.75 + e * .8, .2, 3.15), (s * 1.75 + e * .8, 2.02, 3.15)], [.035, .035], 5) for e in (-1, 1)])
B.done()
B = Bld('inn'); W, D = 7.4, 3.6; plinth(B, W, D, .25); steps(B, 1.8, D / 2 + .5, .25); walls(B, W, 2.5, D, .25, 5, 'wwdww')
for i in range(6): x = -W / 2 + W * i / 5; column(B, x, .25, 2.75, D / 2 + .45, .12)
B.add('red', bx((W + .3, .16, .12), (0, 2.5, D / 2 + .45))); roof(B, W, D, .7, 2.75, .8, 1.3, .25); W2, D2 = 6.1, 2.8
B.add('wood', bx((W2 + 1, .12, D2 + 1.1), (0, 3.3, 0))); walls(B, W2, 1.95, D2, 3.3, 5, 'wwdww')
for s in (-1, 1): B.add('red', bx((W2 + .9, .07, .07), (0, 3.86, s * (D2 / 2 + .48))), bx((W2 + .9, .05, .05), (0, 3.6, s * (D2 / 2 + .48))), bx((.07, .07, D2 + .96), (s * (W2 / 2 + .42), 3.86, 0)), *[bx((.06, .55, .06), (-W2 / 2 - .4 + (W2 + .8) * i / 10, 3.6, s * (D2 / 2 + .48))) for i in range(11)])
for i in range(4): x = -W2 / 2 + W2 * i / 3; B.add('red', tu([(x, 3.3, D2 / 2 + .48), (x, 5.2, D2 / 2 + .48)], [.08, .07], 7)); bracket(B, x, 5.32, D2 / 2 + .48, .6)
roof(B, W2, D2, 1.5, 5.25, .95)
for s in (-1, 1): lantern(B, s * 1.05, 2.05, 2.7, 1.1); lantern(B, s * 2.95, 4.75, 2.05, .9)
B.done()
B = Bld('hall'); W, D = 12, 5.4; B.add('stone', bx((W + 2, .45, D + 2), (0, .22, .1)), bx((W + 1, .4, D + 1), (0, .6, .1)), *[bx((3, .2 * (4 - i), .32), (0, .1 * (4 - i), D / 2 + 1.1 + .3 * i)) for i in range(4)])
walls(B, W, 3.3, D, .8, 7, 'wwwdwww')
for i in range(8): x = -W / 2 + W * i / 7; column(B, x, .8, 4.1, D / 2 + .6, .18); bracket(B, x, 4.32, D / 2 + .6, 1.1)
B.add('red', bx((W + .5, .24, .16), (0, 3.75, D / 2 + .6))); B.add('gold', *[bx((.5, .1, .02), (-W / 2 + W * (i + .5) / 7, 3.75, D / 2 + .69)) for i in range(7)])
B.add('stone', *[bx((.12, .6, .12), (-W / 2 - .3 + (W + .6) * i / 12, 1.1, D / 2 + .98)) for i in range(13) if i not in (5, 6, 7)], *[bx((W * .37, .1, .1), (s * W * .32, 1.35, D / 2 + .98)) for s in (-1, 1)])
roof(B, W, D, .9, 4.25, 1.25, 1.3, .45, .46); W2, D2 = 9.6, 3.7; walls(B, W2, 1.1, D2, 4.85, 7, 'wwwwwww'); 
for i in range(6): bracket(B, -W2 / 2 + W2 * i / 5, 6.15, D2 / 2 + .3, .9)
roof(B, W2, D2, 2.3, 6.05, 1.15, 1.6, .6, .46)
for s in (-1, 1): lantern(B, s * 1.8, 3.1, D / 2 + .95, 1.3); lantern(B, s * 4.6, 3.1, D / 2 + .95, 1.3)
B.done()
B = Bld('pagoda'); B.add('stone', bx((5.2, .5, 5.2), (0, .25, 0)), bx((4.4, .35, 4.4), (0, .65, 0)), bx((1.4, .4, .7), (0, .2, 2.8))); y = .8
for i in range(5):
    w, h = 3.3 - i * .45, 1.5 - i * .1; oct_ = 8
    B.add('wall', loft([(0, y, 0, w / 2, w / 2), (0, y + h, 0, w / 2, w / 2)], 8, a0=0)); 
    for k in range(8):
        a = 2 * pi * k / 8; B.add('red', tu([(sin(a) * w / 2, y, cos(a) * w / 2), (sin(a) * w / 2, y + h, cos(a) * w / 2)], [.085, .08], 6)); a += pi / 8; r = w / 2 * cos(pi / 8)
        if k % 2 == 0: lattice(B, w * .2, h * .5, (sin(a) * r, y + h * .52, cos(a) * r), a, 3, 3)
        else: B.add('red', panel(w * .2, h * .62, (sin(a) * r, y + h * .36, cos(a) * r), a, .04))
    y += h; R0 = w / 2 + .85 - i * .03
    def ring(r, yy, lf): return [(sin(2 * pi * k / 32) * r * (1 / max(cos((2 * pi * k / 32) % (pi / 4) - pi / 8), .1) * cos(pi / 8)), yy + lf * abs(((k / 4) % 1) - .5) ** 3 * 8, cos(2 * pi * k / 32) * r * (1 / cos((2 * pi * k / 32) % (pi / 4) - pi / 8) * cos(pi / 8))) for k in range(32)]
    rs = [ring(w / 2 - .2, y + .55, 0), ring(w / 2 + .1, y + .34, 0), ring(w / 2 + .45, y + .14, .06), ring(R0, y + .04, .26)]; vs = sum(rs, []); fs = [(a * 32 + k, a * 32 + (k + 1) % 32, (a + 1) * 32 + (k + 1) % 32, (a + 1) * 32 + k) for a in range(3) for k in range(32)]
    o = recalc(raw(vs, fs)); recalc_up(o); B.add('roof', o); B.add('wood', raw([(v[0], v[1] - .08, v[2]) for v in vs[64:]], [f[::-1] for f in [(k, (k + 1) % 32, 32 + (k + 1) % 32, 32 + k) for k in range(32)]]))
    for k in range(32):
        p = [rs[a][k] for a in range(4)]; big = k % 4 == 0; B.add('roof', tu([(q[0], q[1] + .03, q[2]) for q in p] , [.06 if big else .04] * 3 + [.05 if big else .035], 4))
    for k in range(4): a = pi / 2 * k; v = ring(R0, y + .04, .26)[k * 8]; B.add('gold', loft([(v[0], v[1] - .1, v[2], .03, .03), (v[0], v[1] - .26, v[2], .07, .07)], 6))
    y += .42
B.add('roof', loft([(0, y - .1, 0, .6, .6), (0, y + .35, 0, .2, .2), (0, y + .5, 0, .14, .14)], 8)); B.add('gold', loft([(0, y + .5 + dy, 0, r, r) for dy, r in ((0, .16), (.1, .26), (.2, .12), (.3, .22), (.4, .1), (.5, .18), (.6, .08), (.75, .13), (.95, .03), (1.5, .008))], 8)); B.done()
B = Bld('gate')
for s in (-1, 1): column(B, s * 3, .45, 4.0, 0, .22); B.add('stone', bx((.95, .5, 1.1), (s * 3, .25, 0), .04), *[tu([(s * 3, .5, e * .28), (s * 3, 1.0, e * .3), (s * 3, 1.25, e * .22)], [.16, .13, .04], 7) for e in (-1, 1)]); bracket(B, s * 3, 4.32, 0, 1)
B.add('red', bx((7.6, .3, .26), (0, 3.85, 0)), bx((6, .2, .18), (0, 2.95, 0)), *[bx((.14, .6, .12), (x, 3.4, 0)) for x in (-1.45, 1.45)]); B.add('gold', *[bx((.34, .3, .28), (s * 3.86, 3.85, 0)) for s in (-1, 1)]); bracket(B, -1.4, 4.3, 0, .8); bracket(B, 1.4, 4.3, 0, .8); bracket(B, 0, 4.3, 0, .8)
roof(B, 6.6, .5, .75, 4.25, .75, 1.4, .45, .4)
for s in (-1, 1): lantern(B, s * 2.2, 2.4, 0, 1.1)
B.done()
B = Bld('tower')
for sx in (-1, 1):
    for sz in (-1, 1): B.add('wood', tu([(sx * 1.25, 0, sz * 1.25), (sx * 1.0, 5, sz * 1.0)], [.14, .11], 6))
    B.add('wood', tu([(-1.2, .6, sx * 1.2), (1.05, 3.4, sx * 1.05)], [.06, .06], 4), tu([(1.2, .6, sx * 1.2), (-1.05, 3.4, sx * 1.05)], [.06, .06], 4), tu([(sx * 1.2, .6, -1.2), (sx * 1.05, 3.4, 1.05)], [.06, .06], 4))
    B.add('wood', bx((2.9, .08, .1), (0, 4.25, sx * 1.4)), bx((.1, .08, 2.9), (sx * 1.4, 4.25, 0)), bx((2.9, .5, .05), (0, 3.95, sx * 1.4)), bx((.05, .5, 2.9), (sx * 1.4, 3.95, 0)))
B.add('wood', bx((3, .16, 3), (0, 3.6, 0)), *[bx((.5, .05, .06), (1.35, .3 + i * .36, 0)) for i in range(10)], *[tu([(1.35, 0, z), (1.35, 3.7, z)], [.04, .04], 4) for z in (-.25, .25)]); roof(B, 2.2, 2.2, 1.25, 5, .75, 1.5, .35, .4); lantern(B, 0, 4.5, 1.2, .8); B.done()
B = Bld('wallseg')                       # 2 m of wall, repeated
B.add('stone', bx((2.0, .5, 1.1), (0, .25, 0))); B.add('wall', bx((2.0, 2.1, .9), (0, 1.5, 0)))
prof = [(-.8, 2.5), (-.72, 2.56), (-.35, 2.72), (0, 3.0), (.35, 2.72), (.72, 2.56), (.8, 2.5)]; B.add('roof', raw([(x, y, z) for x in (-1.0, 1.0) for z, y in prof], [(i, i + 1, i + 8, i + 7) for i in range(6)]))
recalc_up(B.r['roof'][0])
for i in range(5):
    for s in (-1, 1): x = -.8 + .4 * i; B.add('roof', tu([(x, 3.0, 0), (x, 2.75, s * .35), (x, 2.58, s * .72), (x, 2.53, s * .83)], [.06] * 4, 4))
B.add('roof', tu([(-1.0, 3.06, 0), (1.0, 3.06, 0)], [.13, .13], 6)); B.done()
# small props -------------------------------------------------------------
B = Bld('lantern'); B.add('wood', tu([(0, 0, 0), (0, 2.3, 0)], [.075, .055], 7), tu([(0, 2.2, 0), (.25, 2.38, 0), (.55, 2.3, 0)], [.05, .045, .03], 5), tu([(0, 1.8, 0), (.25, 2.05, 0), (.3, 2.32, 0)], [.03, .03, .03], 4)); B.add('stone', loft([(0, 0, 0, .28, .28), (0, .18, 0, .2, .2)], 7, cap=(False, True))); lantern(B, .5, 1.78, 0, 1.15); B.done(.4)
B = Bld('stonelamp'); B.add('stone', loft([(0, 0, 0, .34, .34), (0, .14, 0, .32, .32), (0, .2, 0, .14, .14), (0, .8, 0, .12, .12), (0, .9, 0, .32, .32), (0, 1.0, 0, .32, .32)], 6, cap=(False, True)), loft([(0, 1.36, 0, .22, .22), (0, 1.38, 0, .5, .5), (0, 1.52, 0, .25, .25), (0, 1.68, 0, .08, .08), (0, 1.78, 0, .1, .1), (0, 1.88, 0, .01, .01)], 6), *[tu([(sin(a) * .23, 1, cos(a) * .23), (sin(a) * .23, 1.38, cos(a) * .23)], [.035, .035], 4) for a in [i * pi / 3 for i in range(6)]]); B.add('paper', loft([(0, 1.0, 0, .19, .19), (0, 1.36, 0, .19, .19)], 6)); B.done(.4)
B = Bld('well'); B.add('stone', loft([(0, 0, 0, .95, .95), (0, .15, 0, .9, .9), (0, .75, 0, .84, .84), (0, .85, 0, .92, .92), (0, .85, 0, .62, .62), (0, .2, 0, .6, .6)], 12)); B.add('water', loft([(0, .32, 0, .62, .62), (0, .321, 0, .01, .01)], 12))
for s in (-1, 1): B.add('wood', tu([(s * .78, .6, 0), (s * .78, 2.0, 0)], [.07, .06], 6))
B.add('wood', tu([(-.95, 1.55, 0), (.95, 1.55, 0)], [.06, .06], 7), tu([(-.2, 1.55, 0), (.2, 1.55, 0)], [.13, .13], 8), tu([(.05, 1.5, .13), (.05, 1.0, .13)], [.015, .015], 4), loft([(.05, .72, .13, .13, .13), (.05, 1.0, .13, .17, .17)], 8, cap=(True, False))); roof(B, 1.6, .9, .55, 1.95, .3, 1.4, .2, .34, ends=False); B.done(.5)
B = Bld('boat'); vs = []; n = 13
for i in range(n):
    u = -1 + 2 * i / (n - 1); w = .78 * (1 - abs(u) ** 2.6) ** .7 + .14; y = .32 + .5 * abs(u) ** 3; k = -.12 + .35 * abs(u) ** 3; x = u * 2.5
    vs += [(x, y, -w), (x, (y + k) / 2 - .05, -w * .85), (x, k, -w * .4), (x, k, w * .4), (x, (y + k) / 2 - .05, w * .85), (x, y, w)]
B.add('wood', raw(vs, [(i * 6 + j, i * 6 + j + 1, i * 6 + j + 7, i * 6 + j + 6) for i in range(n - 1) for j in range(5)] + [(0, 1, 2, 3, 4, 5), tuple(range((n - 1) * 6, n * 6))]))
for s in (0, 5): B.add('wood', tu([(vs[i * 6 + s][0], vs[i * 6 + s][1] + .03, vs[i * 6 + s][2]) for i in range(n)], [.05] * n, 5))
B.add('wood', bx((4.0, .05, 1.1), (0, .12, 0)), *[bx((.24, .05, 1.5), (x, .33, 0)) for x in (-1.6, 1.5)], tu([(1.6, .5, .7), (2.7, -.3, 1.3)], [.035, .05], 5)); B.add('thatch', *[loft([(x, .3, 0, .001, .001)], 3) for x in ()] or [raw([(x, .32 + sin(a) * .85 + (.03 if i % 2 else 0), cos(a) * .82) for i, x in enumerate([-1.0 + .2 * q for q in range(11)]) for a in [pi * t / 8 for t in range(9)]], [(i * 9 + t, i * 9 + t + 1, i * 9 + t + 10, i * 9 + t + 9) for i in range(10) for t in range(8)])]); B.done(.5)
B = Bld('tent'); B.add('cloth', loft([(0, 0, 0, 2.1, 2.1), (0, .9, 0, 1.75, 1.75), (0, 1.7, 0, 1.0, 1.0), (0, 2.35, 0, .4, .4), (0, 2.75, 0, .08, .08)], 16, lambda t, i: 1 - .06 * abs(sin(4 * t)) * (4 - i) / 4)); B.add('dark', quad((-.5, .02, 2.16), (.5, .02, 2.16), (.36, .9, 1.8), (-.36, .9, 1.8)), quad((-.36, .9, 1.8), (.36, .9, 1.8), (.06, 1.7, 1.06), (-.06, 1.7, 1.06))); B.add('wood', tu([(0, 2.5, 0), (0, 3.4, 0)], [.05, .04], 5), *[tu([(sin(a) * 2.9, .0, cos(a) * 2.9), (sin(a) * 1.4, 1.35, cos(a) * 1.4)], [.018, .018], 3) for a in (.8, 2.3, 3.9, 5.4)]); B.add('clothtrim', loft([(0, .02, 0, 2.13, 2.13), (0, .28, 0, 2.03, 2.03)], 16, lambda t, i: 1 - .06 * abs(sin(4 * t)))); B.done(.6)
B = Bld('crates')
for x, y, z, r, s in ((-.45, 0, .1, .15, .85), (.5, 0, -.1, -.3, .8), (0, .85, 0, .5, .7)):
    q = [bx((s, s, s), (0, s / 2, 0))] + [bx((s + .05, .1, .1), (0, yy, zz)) for yy in (.06, s - .06) for zz in (s / 2, -s / 2)] + [bx((.1, .1, s + .05), (xx, yy, 0)) for yy in (.06, s - .06) for xx in (s / 2, -s / 2)] + [bx((.1, s, .1), (xx, s / 2, zz)) for xx in (s / 2, -s / 2) for zz in (s / 2, -s / 2)]
    B.add('wood', *[move(o, (x, y, z), r) for o in q])
B.done(.4)
B = Bld('jars'); jar = lambda x, z, s: [loft([(x, dy * s, z, r * s, r * s) for dy, r in ((0, .2), (.12, .32), (.4, .42), (.62, .36), (.74, .2), (.8, .19), (.84, .24))], 11), loft([(x, .84 * s, z, .25 * s, .25 * s), (x, .92 * s, z, .2 * s, .2 * s), (x, .97 * s, z, .02, .02)], 9)]
for i, a in enumerate(((-.45, .1, .95), (.45, -.15, 1.05), (.1, .55, .7))): j = jar(*a); B.add('clay', j[0]); B.add('cloth', j[1])
B.done(.4)
B = Bld('statue'); B.add('stone', bx((1.4, .35, 1.4), (0, .17, 0), .03), bx((1.1, .6, 1.1), (0, .62, 0), .03), bx((1.3, .14, 1.3), (0, .98, 0), .02), loft([(0, 1.05, 0, .46, .4), (0, 1.5, 0, .38, .32), (0, 2.0, 0, .27, .22), (0, 2.4, 0, .33, .24), (0, 2.62, 0, .2, .17), (0, 2.72, 0, .1, .1)], 14, lambda t, i: 1 + (.07 * cos(7 * t) if i < 2 else 0)), ba(.2, (0, 2.92, .01), (.9, 1.12, 1), 2), ba(.09, (0, 3.18, -.02), sub=1), *[tu([(s * .33, 2.42, 0), (s * .4, 2.1, .12), (s * .1, 1.98, .34)], [.12, .11, .07], 7) for s in (-1, 1)], tu([(0, 2.3, .38), (0, 1.1, .42)], [.045, .03], 5), bx((.3, .05, .1), (0, 2.02, .39))); B.done(.5)
B = Bld('table'); B.add('wood', bx((1.5, .08, 1.0), (0, .76, 0), .01), *[tu([(sx * .62, 0, sz * .38), (sx * .6, .72, sz * .36)], [.05, .045], 6) for sx in (-1, 1) for sz in (-1, 1)], *[loft([(sx * 1.05, 0, 0, .18, .18), (sx * 1.05, .4, 0, .2, .2), (sx * 1.05, .44, 0, .2, .2)], 9, cap=(False, True)) for sx in (-1, 1)]); B.add('clay', loft([(.15, .8, 0, .08, .08), (.15, .88, 0, .14, .14), (.15, .98, 0, .1, .1), (.15, 1.02, 0, .02, .02)], 9), tu([(.27, .88, 0), (.36, .96, 0)], [.025, .015], 5), *[loft([(x, .8, z, .035, .035), (x, .87, z, .055, .055)], 7) for x, z in ((-.2, .2), (-.35, -.2), (.45, .25))]); B.done(.4)
B = Bld('campfire'); B.add('stone', *[ba(.14 + .03 * (i % 2), (sin(a) * .62, .07, cos(a) * .62), (1, .7, 1), 1) for i, a in enumerate([j * 2 * pi / 9 for j in range(9)])]); B.add('wood', *[tu([(sin(a) * .5, .06, cos(a) * .5), (-sin(a) * .06, .42, -cos(a) * .06)], [.075, .06], 6) for a in [i * 1.26 for i in range(5)]]); fl = []
for a, h, r in ((0, .95, .16), (1.6, .7, .12), (3.3, .8, .13), (4.8, .6, .11)): fl.append(tu([(sin(a) * .14, .12, cos(a) * .14), (sin(a) * .2, .35, cos(a) * .2), (sin(a + .6) * .1, h * .7 + .1, cos(a + .6) * .1), (sin(a) * .05, h + .1, cos(a) * .05)], [r * .7, r, r * .5, .005], 6))
B.add('fire', *fl); SHADE['fire'] = lambda x, y, z, *n: mix('#ff5a10', '#ffe070', 1 - y / 1.0); B.done(.3, .1)
B = Bld('bones'); bo = lambda x, z, a, l: [tu([(x - sin(a) * l, .05, z - cos(a) * l), (x + sin(a) * l, .06, z + cos(a) * l)], [.03, .03], 5)] + [ba(.045, (x + s * sin(a) * l, .055, z + s * cos(a) * l), sub=1) for s in (-1, 1)]
B.add('bone', *sum([bo(-.4, .1, .4, .25), bo(.1, .4, 1.8, .22), bo(.35, -.2, 2.6, .28)], []), ba(.15, (.05, .13, 0), (.9, .85, 1.1), 2), bx((.14, .07, .1), (.05, .05, .14), .01), *[tu([(-.1 + i * .09, .02, -.45), (-.12 + i * .09, .26, -.4), (-.1 + i * .09, .3, -.2)], [.018, .018, .008], 4) for i in range(5)]); B.add('dark', *[ba(.035, (.05 + s * .055, .15, .14), sub=1) for s in (-1, 1)]); B.done(.3)
B = Bld('altar'); B.add('stone', loft([(0, 0, 0, 3.8, 3.8), (0, .3, 0, 3.7, 3.7), (0, .32, 0, 3.3, 3.3), (0, .62, 0, 3.2, 3.2), (0, .64, 0, 2.8, 2.8), (0, .9, 0, 2.7, 2.7), (0, .901, 0, .01, .01)], 16), *[tu([(sin(a) * 3.2, .3, cos(a) * 3.2), (sin(a) * 3.2, 1.9, cos(a) * 3.2), (sin(a) * 2.95, 2.5, cos(a) * 2.95)], [.22, .17, .02], 5) for a in [i * pi / 4 + .39 for i in range(8)]])
B.add('moon', tu([(sin(.6 + 5.1 * i / 20) * 1.7, 2.9 - cos(.6 + 5.1 * i / 20) * -1.7, 0) for i in range(21)], [.03 + .27 * sin(pi * i / 20) for i in range(21)], 7)); B.add('gold', *[tu([(sin(a) * 2.1, .92, cos(a) * 2.1), (sin(a) * 2.1, 1.1, cos(a) * 2.1)], [.16, .2], 7) for a in [i * pi / 3 for i in range(6)]]); B.done(1)
B = Bld('arena')                         # 10 m square, scaled in the game
B.add('stone', bx((10, 1.0, 10), (0, .5, 0)), bx((10.4, .2, 10.4), (0, 1.1, 0)), bx((10.6, .25, 10.6), (0, .12, 0))                                      )
for sx in (-1, 1):
    for sz in (-1, 1): column(B, sx * 4.7, 1.2, 5.2, sz * 4.7, .2); B.add('gold', ba(.3, (sx * 4.7, 5.4, sz * 4.7), (1, 1, 1), 2)); lantern(B, sx * 4.3, 4.3, sz * 4.7, 1.3); B.add('wood', tu([(sx * 4.7, 4.95, sz * 4.7), (sx * 4.2, 4.95, sz * 4.7)], [.05, .04], 5))
    for z0, z1 in ((-4.7, 4.7),): B.add('red', tu([(sx * 4.85, 1.9, z0), (sx * 4.85, 1.9, z1)], [.05, .05], 5), *[tu([(sx * 4.85, 1.2, z0 + i * 1.175), (sx * 4.85, 2.0, z0 + i * 1.175)], [.06, .06], 5) for i in range(9)])
B.done(.8)
B = Bld('bridge')                        # 6 m long, gently arched
ar = lambda x: .18 + .34 * (1 - (x / 3.0) ** 2); n = 20
B.add('wood', *[bx((.28, .09, 2.5), (-3 + 6 * (i + .5) / n, ar(-3 + 6 * (i + .5) / n) - .12, 0)) for i in range(n)])
for s in (-1, 1): B.add('red', tu([(x, ar(x) + .82, s * 1.18) for x in [-3 + i for i in range(7)]], [.065] * 7, 6), tu([(x, ar(x) + .42, s * 1.18) for x in [-3 + i for i in range(7)]], [.04] * 7, 5), *[tu([(x, ar(x) - .2, s * 1.18), (x, ar(x) + .95, s * 1.18)], [.075, .07], 6) for x in (-3, -1.8, -.6, .6, 1.8, 3)]); B.add('gold', *[ba(.09, (x, ar(x) + 1.0, s * 1.18), sub=1) for x in (-3, -1.8, -.6, .6, 1.8, 3)])
B.done(.6)
B = Bld('fence'); B.add('wood', *[tu([(x, 0, 0), (x, 1.05 + .06 * ((i * 7) % 3), 0)], [.06, .05], 6) for i, x in enumerate((-.5, 0))], *[tu([(-.5, y, .04), (.5, y + .02, .04)], [.035, .035], 5) for y in (.4, .8)]); B.done(.3)
B = Bld('cave'); rk = ba(3.2, (0, 0, 0), (1.1, .95, .85), 3); rough(rk, .9, .5, 3); cut(rk, lambda x, y, z: y > -.4); B.add('stone', rk, *[rough(ba(.7 + .3 * (i % 2), (x, .3, z), (1, 1.2, 1), 2), .3, 1.2, i) for i, (x, z) in enumerate(((-2.1, 2.3), (2.2, 2.2), (-3, .8), (3.1, .7)))], rough(ba(1.0, (0, 2.55, 2.0), (1.9, .55, .8), 2), .3, 1, 9)); B.add('dark', loft([(0, 0, 2.86, 1.35, .05), (0, 1.1, 2.86, 1.3, .05), (0, 1.8, 2.72, .85, .05), (0, 2.1, 2.6, .1, .05)], 8)); B.done(1)
B = Bld('chest'); B.add('red', bx((.92, .5, .6), (0, .27, 0), .02)); B.add('gold', *[bx((.06, .53, .63), (x, .28, 0)) for x in (-.36, .36)], bx((.95, .05, .63), (0, .04, 0)), bx((.95, .05, .63), (0, .5, 0))); B.done(.3)
B = Bld('chestlid')                      # origin on the hinge (back edge)
B.add('red', raw([(x, sin(a) * .22, .31 + cos(a) * .3) for x in (-.46, .46) for a in [pi * t / 6 for t in range(7)]], [(t, t + 1, t + 8, t + 7) for t in range(6)] + [tuple(range(7)), tuple(range(13, 6, -1))])); B.add('gold', *[tu([(x, sin(a) * .225, .31 + cos(a) * .305) for a in [pi * t / 6 for t in range(7)]], [.03] * 7, 4) for x in (-.36, .36)], bx((.16, .18, .05), (0, -.02, .63), .01)); B.done(.3)
# landscape ---------------------------------------------------------------
def leafcol(lo, hi, y0, y1, j=.12):
    return lambda x, y, z, nx, ny, nz: mix(lo, hi, (y - y0) / (y1 - y0) * .6 + .4 * max(0, ny) + R.uniform(-j, j))
def blade(p, d, l, w, droop=.3):
    p = Vector(p); d = Vector(d).normalized(); s = d.cross(Vector((0, 1, 0))); s = s.normalized() if s.length > .01 else Vector((1, 0, 0)); m = p + d * l * .45; e = p + d * l - Vector((0, l * droop, 0)); return [p, m + s * w, e, m - s * w]
def blades(L): vs = []; fs = []; [(fs.append(tuple(range(len(vs), len(vs) + 4))), vs.extend(b)) for b in L]; return raw([tuple(v) for v in vs], fs)
for v in range(3):                       # bamboo clumps
    cul = []; lv = []
    for i in range(5):
        a = i * 2.4 + v; r = .15 + .62 * R.random(); x, z = sin(a) * r, cos(a) * r; h = R.uniform(4.6, 7.4); tx, tz = sin(a) * R.uniform(.02, .11), cos(a) * R.uniform(.02, .11); at = lambda u: (x + tx * u * h + tx * 1.6 * u ** 4 * h * .5, u * h, z + tz * u * h + tz * 1.6 * u ** 4 * h * .5)
        cul.append(tu([at(u) for u in (0, .3, .6, .82, 1)], [.08, .075, .06, .038, .008], 4, cap=False))
        for k in range(1, 5): cul.append(loft([(at(k * .15)[0], at(k * .15)[1], at(k * .15)[2], .1, .1), (at(k * .15)[0], at(k * .15)[1] + .06, at(k * .15)[2], .085, .085)], 4))
        for k in range(5):
            u = .52 + .12 * k; c = Vector(at(u)); b = R.random() * 6.3; q = c + Vector((sin(b) * .32, .12, cos(b) * .32))
            for m in range(5): e = b + R.uniform(-1.2, 1.2); lv.append(blade(q + Vector((R.uniform(-.2, .2), R.uniform(-.1, .15), R.uniform(-.2, .2))), (sin(e), R.uniform(-.5, .25), cos(e)), R.uniform(.55, .95), .075, .35))
    part('bamboo%d.stem' % v, cul, 60, lambda x, y, z, *n: mix('#4f7f34', '#a4c564', y / 7), .4, .5, group='bamboo%d' % v, rays=12); part('bamboo%d.leaf' % v, blades(lv), 10, leafcol('#4d8a34', '#a8d468', 2, 7.5), .35, .8, group='bamboo%d' % v, rays=12, flat=True)
def bough(p0, dirn, l, r, bend=.3, n=4): p = Vector(p0); d = Vector(dirn).normalized(); out = [tuple(p)]; [(d.__iadd__(Vector((R.uniform(-bend, bend), R.uniform(-bend * .4, bend * .6), R.uniform(-bend, bend)))), d.normalize(), p.__iadd__(d * l / n), out.append(tuple(p))) for _ in range(n)]; return out, tu(out, [r * (1 - .8 * i / n) for i in range(n + 1)], 6, cap=False)
def pad(c, r, h, sub=2, sd=0): o = ba(1, (0, 0, 0), (r, h, r * .85), sub); rough(o, .16 * r, 1.6 / r, sd); move(o, c); return deform(o, lambda x, y, z: (x, max(y, c[1] - h * .35), z))
for v in range(2):                       # layered mountain pine
    wood = []; pads = []; tr = [(0, 0, 0), (.1, .6, .04), (-.05, 1.3, .02), (.12, 2.0, -.05), (.02, 2.7, 0), (.08, 3.2, 0)]; wood.append(tu(tr, [.26, .19, .16, .12, .08, .03], 7, cap=False)); wood += [tu([(0, .15, 0), (sin(a) * .42, -.03, cos(a) * .42)], [.12, .03], 5) for a in (.3, 2.2, 4.4)]
    for i in range(6): a = i * 2.3 + v * 1.1; y = 1.0 + i * .42; l = 1.05 - i * .12; p, o = bough((0, y, 0), (sin(a), .25, cos(a)), l, .07, .2, 3); wood.append(o); pads.append(pad((p[-1][0], p[-1][1] + .1, p[-1][2]), .78 - i * .06, .3, 2, i + v * 9))
    pads.append(pad((.08, 3.35, 0), .62, .36, 2, 30 + v))
    part('pine%d.stem' % v, wood, 60, lambda x, y, z, *n: mix('#3c2a20', '#74543c', R.random() * .6 + y * .1), .5, .6, group='pine%d' % v, rays=14); g = part('pine%d.leaf' % v, pads, 28, leafcol('#1f4632', '#5c8c50', .8, 3.6, .1), .6, .8, group='pine%d' % v, rays=14)
    c = g.copy(); c.data = g.data.copy(); bpy.context.scene.collection.objects.link(c); part('pine%d.snowleaf' % v, c, 28, lambda x, y, z, nx, ny, nz: '#f2f7ff' if ny > .32 else mix('#2a4a44', '#6f8f88', y / 4), .4, .8, rays=14)
for v in range(2):                       # willow: hanging ribbons of leaves
    wood = [tu([(0, 0, 0), (.06, .7, .05), (-.08, 1.5, .1), (.05, 2.2, 0)], [.34, .24, .2, .16], 8, cap=False)] + [tu([(0, .2, 0), (sin(a) * .5, -.04, cos(a) * .5)], [.15, .03], 5) for a in (.8, 2.9, 5)]; crown = []; hang = []
    for i in range(6): a = i * 1.05 + v * .5; p, o = bough((.03, 2.0, 0), (sin(a), .75, cos(a)), 1.35, .11, .22, 3); wood.append(o); crown.append(pad((p[-1][0] * .85, p[-1][1] + .08, p[-1][2] * .85), .72, .42, 2, i + 40 + v * 7))
    crown.append(pad((0, 3.15, 0), .85, .5, 2, 55 + v)); vs = []; fs = []
    for i in range(64):
        a = i * 2.399 + v; r = 1.05 + .75 * ((i * 7) % 10) / 10; x, z = sin(a) * r, cos(a) * r; y0 = 2.95 - .35 * (r - 1) + R.uniform(-.15, .15); l = R.uniform(1.2, 2.3); sx, sz = cos(a) * .075, -sin(a) * .075; b0 = len(vs)
        for k in range(5): u = k / 4; w = (1 - .55 * u) * (.7 if k == 0 else 1); ox = .12 * sin(u * 2.6 + i); vs += [(x * (1 + .1 * u) - sx * w + ox * cos(a), y0 - l * u, z * (1 + .1 * u) - sz * w), (x * (1 + .1 * u) + sx * w + ox * cos(a), y0 - l * u, z * (1 + .1 * u) + sz * w)]
        fs += [(b0 + 2 * k, b0 + 2 * k + 1, b0 + 2 * k + 3, b0 + 2 * k + 2) for k in range(4)]
    part('willow%d.stem' % v, wood, 60, lambda x, y, z, *n: mix('#40322a', '#7a6450', R.random() * .5 + y * .12), .5, .6, group='willow%d' % v, rays=14); part('willow%d.crown' % v, crown, 180, leafcol('#5c8c34', '#a8cc60', 2, 3.8, .1), .55, .8, group='willow%d' % v, rays=14); part('willow%d.leaf' % v, raw(vs, fs), 10, leafcol('#6a9c3c', '#b4d670', .8, 3, .15), .2, .5, group='willow%d' % v, rays=10, flat=True)
for v in range(2):                       # plum in blossom
    wood = [tu([(0, 0, 0), (.16, .5, .05), (-.1, 1.0, .1), (.12, 1.5, 0)], [.24, .17, .15, .11], 7, cap=False)]; tips = []
    for i in range(6):
        a = i * 1.1 + v * .7; p, o = bough((.0 if i % 2 else .1, 1.0 + .1 * i, .03), (sin(a), .7, cos(a)), 1.35, .08, .42, 4); wood.append(o); tips += p[1:]
        p2, o2 = bough(p[2], (sin(a + 1), .5, cos(a + 1)), .8, .04, .4, 3); wood.append(o2); tips += p2[1:]
    fl = []
    for t in tips:
        for k in range(3): c = Vector(t) + Vector((R.gauss(0, .15), R.gauss(.04, .12), R.gauss(0, .15))); fl.append(ba(R.uniform(.11, .2), tuple(c), (1, .8, 1), 1) if k < 1 else blades([blade(c, (sin(b), .5, cos(b)), .22, .09, 0) for b in (k, k + 2.1, k + 4.2)]))
    part('plum%d.stem' % v, wood, 60, lambda x, y, z, *n: mix('#2c1f1c', '#5e443a', R.random() * .6), .5, .5, group='plum%d' % v, rays=14); part('plum%d.leaf' % v, fl, 20, lambda x, y, z, *n: mix('#d8688c', '#ffdfe8', R.random()), .3, .4, group='plum%d' % v, rays=12, flat=True)
wood = [tu([(0, 0, 0), (.1, .7, 0), (-.08, 1.4, .06), (.06, 2.1, 0)], [.24, .17, .12, .06], 7, cap=False)]
for i in range(7): p, o = bough((0, .7 + .2 * i, .02), (sin(i * 2.2), .5, cos(i * 2.2)), 1.1 - .06 * i, .07, .5, 4); wood += [o, bough(p[2], (sin(i * 2.2 + 1.2), .6, cos(i * 2.2 + 1.2)), .5, .03, .4, 2)[1]]
part('dead.stem', wood, 60, lambda x, y, z, *n: mix('#5a4636', '#a08468', R.random() * .5 + .2 * y), .5, .5)
part('shrub.leaf', [pad((x, .32, z), r, .42, 2, i + 70) for i, (x, z, r) in enumerate(((0, 0, .55), (.4, .15, .4), (-.35, .2, .42), (.05, -.35, .4)))] + [blades([blade((sin(a) * .35, .5, cos(a) * .35), (sin(a), .8, cos(a)), .4, .05, .3) for a in [i * .55 for i in range(24)]])], 180, leafcol('#3a6a2c', '#8cbc50', 0, .8, .12), .5, .5)
for v in range(4):
    o = ba(.85, (0, 0, 0), (1, .78, .9), 2); rough(o, .5, .9, v + 3); mod(o, 'DECIMATE', ratio=.55); cut(o, lambda x, y, z: y > -.45); part('rock%d.stone' % v, [o] + [move(rough(ba(.3, sub=1), .1, 2, v), (sin(v * 2 + 1) * .8, -.15, cos(v * 2 + 1) * .75))], 25, lambda x, y, z, nx, ny, nz: [.72 + .3 * max(0, ny) + .1 * noise.noise(Vector((x, y, z)) * 3)] * 3, .5, .5)
L = [];
for i in range(34): a = R.random() * 6.3; r = R.random() * .7; p = (sin(a) * r, 0, cos(a) * r); h = R.uniform(.8, 1.6); q = Vector((R.uniform(-.25, .25), 1, R.uniform(-.25, .25))).normalized(); s = Vector((cos(a), 0, -sin(a))) * .035; P = Vector(p); L.append([P - s, P + s, P + q * h * .65 + s, P + q * h + Vector((q.x * .3, 0, q.z * .3))])
part('reeds.leaf', [blades(L)], 10, lambda x, y, z, *n: mix('#6d7a3c', '#d2c680', y / 1.4), .3, .4, group='reeds', flat=True, rays=10)
part('reeds.head', [tu([(x, 0, z), (x * 1.05, 1.1, z), (x * 1.1, 1.5, z)], [.012, .01, .006], 3) for x, z in ((.1, .2), (-.4, .1), (.45, -.2), (-.1, -.5), (.3, .5))] + [tu([(x * 1.07, 1.3, z), (x * 1.1, 1.45, z), (x * 1.13, 1.72, z)], [.02, .055, .01], 5) for x, z in ((.1, .2), (-.4, .1), (.45, -.2), (-.1, -.5), (.3, .5))], 60, lambda x, y, z, *n: '#b08a58' if y > 1.25 else '#8a8a4a', .2, .3, group='reeds')
fl = []; st = []
for i in range(9): a = i * 2.4; r = .18 + .085 * i; x, z = sin(a) * r, cos(a) * r; h = .18 + .1 * (i % 3); st.append([Vector((x - .012, 0, z)), Vector((x + .012, 0, z)), Vector((x + .01, h, z)), Vector((x - .01, h, z))]); st += [blade((x, .02, z), (sin(b), .9, cos(b)), .2, .025, .3) for b in (a, a + 2, a + 4)]; fl += [blade((x, h, z), (sin(b + i), .35, cos(b + i)), .11, .04, 0) for b in [k * 1.2566 for k in range(5)]]
part('flowers.leaf', blades(st), 10, lambda x, y, z, *n: mix('#4a7a30', '#8cbc50', y / .3), .1, .2, flat=True, rays=6); part('flowers.petal', blades(fl), 10, None, .1, .2, flat=True, rays=6)
part('tuft.leaf', [blades([blade((sin(a) * .12, -.03, cos(a) * .12), (sin(a) * .7, 1, cos(a) * .7), .26 + .12 * (i % 3), .028, .35) for i, a in enumerate([j * .7 for j in range(9)])])], 10, lambda x, y, z, *n: mix('#47752c', '#a6cc60', y / .3), .2, .2, flat=True, rays=6)
for v in range(3):                       # crags for impassable ground: 1 unit wide, 1 unit high (scaled)
    o = ba(1, (0, .3, 0), (1.32, .85, 1.32), 3); rough(o, .75, .9, v * 5 + 2); mod(o, 'DECIMATE', ratio=.32); deform(o, lambda x, y, z: (x * (1.12 - .32 * max(0, y)), y, z * (1.12 - .32 * max(0, y)))); cut(o, lambda x, y, z: y > -.42)
    part('crag%d.stone' % v, o, 22, lambda x, y, z, nx, ny, nz: [.62 + .3 * max(0, ny) + .16 * noise.noise(Vector((x, y * 3, z)) * 2) + .12 * y] * 3, .4, .8); 
    c = o.copy(); c.data = o.data.copy(); bpy.context.scene.collection.objects.link(c); part('crag%d.snowstone' % v, c, 22, lambda x, y, z, nx, ny, nz: '#f4f8ff' if ny > .5 and y > .15 else [.62 + .16 * noise.noise(Vector((x, y * 3, z)) * 2) + .12 * y] * 3, .4, .8)
for v in range(3):                       # world-map peaks, 1 unit high
    vs = []; fs = []; seg = 12
    for i, (y, r) in enumerate(((-.05, .62), (.2, .43), (.45, .27), (.7, .13), (.88, .045))):
        for k in range(seg): a = 2 * pi * k / seg; j = 1 + (.3 if k % 2 else -.18) * (1 if i else .4) * (1 - .3 * R.random()); vs.append((sin(a) * r * j, y + R.uniform(-.04, .04) * (i > 0), cos(a) * r * j))
    vs.append((.01 * v, 1, 0)); fs = [(i * seg + k, i * seg + (k + 1) % seg, (i + 1) * seg + (k + 1) % seg, (i + 1) * seg + k) for i in range(4) for k in range(seg)] + [(48 + k, 48 + (k + 1) % seg, 60) for k in range(seg)]; o = recalc(raw(vs, fs))
    for nm, sl in (('stone', 2), ('snowstone', .5)):
        c = o.copy(); c.data = o.data.copy(); bpy.context.scene.collection.objects.link(c); part('peak%d.%s' % (v, nm), c, 15, (lambda sl: lambda x, y, z, nx, ny, nz: '#f2f7ff' if y > sl + .08 * sin(math.atan2(x, z) * 5) else [.72 + .35 * y] * 3)(sl), .35, .3)
    bpy.data.objects.remove(o)
finish('world.glb', {'bamboo': (.3, .36), 'willow': (.34, .4), 'plum': (.3, .36), 'pine': (.34, .4), 'shrub': (.45, .5)})
