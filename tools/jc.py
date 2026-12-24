"""Helpers for this game's models. Shapes are written in GAME axes: x right, y up, +z forward."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bl_kit import *
from math import sin, cos, pi
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def B(p): return Vector((p[0], -p[2], p[1]))        # game -> Blender
def Gm(v): return (v.x, v.z, -v.y)                  # Blender -> game
_n = [0]
def nn(): _n[0] += 1; return 'p%d' % _n[0]
def raw(vs, fs):
    o = mesh(nn(), [B(v) for v in vs], fs); return o
def recalc(o):
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free(); return o
def loft(rings, seg=12, fold=None, cap=(False, False), arc=None, a0=0.0):
    "rings: (cx,y,cz,rx,rz). fold(theta,i)->radius factor. arc limits the sweep (open shell). theta 0 = front."
    n = seg + 1 if arc else seg; vs = []
    for i, (cx, y, cz, rx, rz) in enumerate(rings):
        for k in range(n):
            t = (a0 - arc / 2 + arc * k / seg) if arc else 2 * pi * k / seg
            f = fold(t, i) if fold else 1
            vs.append((cx + sin(t) * rx * f, y, cz + cos(t) * rz * f))
    fs = []
    for i in range(len(rings) - 1):
        for k in range(seg):
            a = i * n + k; b = i * n + (k + 1) % n if not arc else a + 1; fs.append((a, b, b + n, a + n))
    if cap[0]: fs.append(tuple(range(n))[::-1])
    if cap[1]: fs.append(tuple(range((len(rings) - 1) * n, len(rings) * n)))
    o = raw(vs, fs); return recalc(o) if not arc else o
def tu(pts, rad, seg=6, flat=1.0, cap=True): return tube(nn(), [B(p) for p in pts], rad, None, seg, None, flat, cap)
def ba(r, at=(0, 0, 0), s=(1, 1, 1), sub=2): return ball(nn(), r, B(at), (s[0], s[2], s[1]), None, sub)
def bx(size, at=(0, 0, 0), bevel=0, rot=None):
    o = box(nn(), (size[0], size[2], size[1]), (0, 0, 0), None, bevel)
    if rot: o.data.transform(Matrix.Rotation(rot[1], 4, 'Z') @ Matrix.Rotation(rot[0], 4, 'X') @ Matrix.Rotation(-rot[2], 4, 'Y'))
    o.data.transform(Matrix.Translation(B(at))); return o
def ribbon(pts, w, th=0.012, side=None):
    "flat strap through pts; side(i)->width direction in game axes"
    vs = []; P = [Vector(p) for p in pts]
    for i, p in enumerate(P):
        d = (P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized(); s = Vector(side(i) if callable(side) else (side or (1, 0, 0))); s = (s - d * s.dot(d)).normalized(); n = d.cross(s) * th; ww = w[i] if isinstance(w, (list, tuple)) else w
        vs += [p - s * ww + n, p + s * ww + n, p + s * ww - n, p - s * ww - n]
    fs = [(0, 1, 2, 3)]
    for i in range(len(P) - 1):
        for k in range(4): a = i * 4 + k; b = i * 4 + (k + 1) % 4; fs.append((a, b, b + 4, a + 4))
    e = (len(P) - 1) * 4; fs.append((e + 3, e + 2, e + 1, e)); return recalc(raw(vs, fs))
def move(o, at=(0, 0, 0), ry=0, s=1, rx=0, rz=0):
    o.data.transform(Matrix.Translation(B(at)) @ Matrix.Rotation(ry, 4, 'Z') @ Matrix.Rotation(rx, 4, 'X') @ Matrix.Rotation(-rz, 4, 'Y') @ Matrix.Scale(s, 4)); return o
def deform(o, fn):
    for v in o.data.vertices: v.co = B(fn(*Gm(v.co)))
    o.data.update(); return o
def cut(o, keep):
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.delete(bm, geom=[v for v in bm.verts if not keep(*Gm(v.co))], context='VERTS'); bm.to_mesh(o.data); bm.free(); return o
PARTS = []
def part(name, objs, ang=50, col=None, strength=.55, dist=.25, group=None, rays=20, flat=False):
    "Finish a named part: join, shade, colour (game axes fn or '#hex' or None=white), then AO against itself."
    if not isinstance(objs, (list, tuple)): objs = [objs]
    o = join(name, objs)
    if not flat: smooth_(o, ang)
    paint(o, (lambda p, n: '#ffffff') if col is None else (lambda p, n: col) if isinstance(col, str) else (lambda p, n: col(*Gm(p), *Gm(n))))
    o['g'] = group or name; PARTS.append((o, strength, dist, rays)); return o
def lite(o, solid, cards):
    "A light copy ('lt-' name) for forests: loose leaves are thinned and widened, solid shapes are decimated."
    c = o.copy(); c.data = o.data.copy(); c.name = 'lt-' + o.name; bpy.context.scene.collection.objects.link(c); me = c.data
    if len(me.vertices) >= 3.9 * len(me.polygons) and all(len(p.vertices) == 4 for p in me.polygons):
        rnd = random.Random(5); drop = set()
        for p in me.polygons:
            if rnd.random() > cards: drop.add(p.index); continue
            m = sum((me.vertices[i].co for i in p.vertices), Vector()) / 4
            for i in p.vertices: me.vertices[i].co = m + (me.vertices[i].co - m) * min(1.6, cards ** -.45)
        b = bmesh.new(); b.from_mesh(me); b.faces.ensure_lookup_table(); bmesh.ops.delete(b, geom=[b.faces[i] for i in drop], context='FACES'); b.to_mesh(me); b.free()
    else:
        bpy.context.view_layer.objects.active = c; d = c.modifiers.new('d', 'DECIMATE'); d.ratio = solid
        with bpy.context.temp_override(object=c, active_object=c, selected_objects=[c]): bpy.ops.object.modifier_apply(modifier='d')
    return c
def finish(out, light={}):
    m = mat('m', vcol=True, double=True); groups = {}
    for p in PARTS: groups.setdefault(p[0]['g'], []).append(p)
    for ps in groups.values():
        obs = [p[0] for p in ps]; ao(obs, ps[0][1], ps[0][2], ps[0][3])
    for o, *_ in list(PARTS):
        for k, v in light.items():
            if o.name.startswith(k): PARTS.append((lite(o, *v), 0, 0, 0))
    for o, *_ in PARTS:
        o.data.materials.clear(); o.data.materials.append(m)
        print('%-22s %6d tris' % (o.name, sum(len(p.vertices) - 2 for p in o.data.polygons)))
        for a in [a for a in o.data.attributes if a.name in ('sharp_face_x',)]: o.data.attributes.remove(a)
    raw_ = os.path.join(os.environ.get('TMPDIR', '/tmp'), 'jc_' + out); export(raw_, anim=False)
    import subprocess; subprocess.run(['node', os.path.join(ROOT, 'tools', 'pack.mjs'), raw_, os.path.join(ROOT, 'assets', out)], check=True)
