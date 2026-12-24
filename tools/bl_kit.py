"""Blender helpers for game assets. Run: Blender -b --factory-startup --python-exit-code 1 -P build.py
Blender is Z-up; the GLB export converts to three.js Y-up (Blender -Y = three +Z = forward for characters)."""
import bpy, bmesh, math, random, os
from mathutils import Vector, Matrix, noise
def reset(seed=1):
    bpy.ops.wm.read_factory_settings(use_empty=True); random.seed(seed)
def _lin(c):
    c=c.lstrip('#'); v=[int(c[i:i+2],16)/255 for i in (0,2,4)]
    return [x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in v]
def mat(name,color='#ffffff',rough=.8,metal=0.,emit=None,strength=1.,vcol=False,double=False):
    m=bpy.data.materials.get(name)
    if m: return m
    m=bpy.data.materials.new(name); m.use_nodes=True; b=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value=(*_lin(color),1); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    if emit: b.inputs['Emission Color'].default_value=(*_lin(emit),1); b.inputs['Emission Strength'].default_value=strength
    if vcol:
        n=m.node_tree.nodes.new('ShaderNodeVertexColor'); n.layer_name='Col'; m.node_tree.links.new(n.outputs[0],b.inputs['Base Color'])
    m.use_backface_culling=not double
    return m
def obj(name,me,m=None,parent=None):
    o=bpy.data.objects.new(name,me); bpy.context.scene.collection.objects.link(o)
    if m: me.materials.append(m)
    if parent: o.parent=parent
    return o
def empty(name,loc=(0,0,0),parent=None):
    o=bpy.data.objects.new(name,None); bpy.context.scene.collection.objects.link(o); o.location=loc; o.parent=parent; return o
def _bm(name,fn,m,parent):
    bm=bmesh.new(); fn(bm); me=bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); return obj(name,me,m,parent)
def box(name,size,loc=(0,0,0),m=None,bevel=0,parent=None):
    def f(bm):
        bmesh.ops.create_cube(bm,size=1); bmesh.ops.scale(bm,vec=size,verts=bm.verts); bmesh.ops.translate(bm,vec=loc,verts=bm.verts)
        if bevel: bmesh.ops.bevel(bm,geom=bm.edges[:],offset=bevel,segments=2,affect='EDGES',profile=.7)
    return _bm(name,f,m,parent)
def ball(name,r,loc=(0,0,0),scale=(1,1,1),m=None,sub=3,parent=None):
    def f(bm):
        bmesh.ops.create_icosphere(bm,subdivisions=sub,radius=r); bmesh.ops.scale(bm,vec=scale,verts=bm.verts); bmesh.ops.translate(bm,vec=loc,verts=bm.verts)
    return _bm(name,f,m,parent)
def tube(name,pts,radii,m=None,seg=10,parent=None,flat=1.,cap=True):
    """Loft a tube through pts with per-point radii: limbs, trunks, horns, tails, bodies."""
    pts=[Vector(p) for p in pts]
    def f(bm):
        rings=[]; up=None
        for i,p in enumerate(pts):
            d=(pts[min(i+1,len(pts)-1)]-pts[max(i-1,0)]).normalized()
            if up is None: up=Vector((1,0,0)) if abs(d.x)<.9 else Vector((0,1,0))
            a=(up-d*up.dot(d)).normalized(); up=a; b=d.cross(a); r=radii[i]
            rings.append([bm.verts.new(p+a*math.cos(t)*r+b*math.sin(t)*r*flat) for t in (2*math.pi*k/seg for k in range(seg))])
        for A,B in zip(rings,rings[1:]):
            for k in range(seg): bm.faces.new((A[k],A[(k+1)%seg],B[(k+1)%seg],B[k]))
        if cap: bm.faces.new(rings[0][::-1]); bm.faces.new(rings[-1])
        bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    return _bm(name,f,m,parent)
def lathe(name,prof,m=None,seg=16,parent=None):
    "prof = [(radius,z),...]"
    return tube(name,[(0,0,z+i*1e-5) for i,(r,z) in enumerate(prof)],[max(r,1e-4) for r,z in prof],m,seg,parent)
def mesh(name,verts,faces,m=None,parent=None):
    me=bpy.data.meshes.new(name); me.from_pydata(verts,[],faces); me.update(); return obj(name,me,m,parent)
def active(o):
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active=o
def mod(o,kind,**kw):
    active(o); x=o.modifiers.new(kind,kind)
    for k,v in kw.items(): setattr(x,k,v)
    bpy.ops.object.modifier_apply(modifier=x.name); return o
def rough(o,amount=.1,scale=1.,seed=0):
    for v in o.data.vertices: v.co+=v.normal*noise.fractal(v.co*scale+Vector((seed*7.1,seed*3.3,seed)),1.,2.,3)*amount
    o.data.update(); return o
def fuse(name,objs,voxel=.05,smooth=6,ratio=None):
    "Join overlapping shapes into ONE organic skin (sculpted look), then smooth and reduce."
    o=join(name,objs); mod(o,'REMESH',mode='VOXEL',voxel_size=voxel); mod(o,'SMOOTH',iterations=smooth,factor=.5)
    if ratio: mod(o,'DECIMATE',ratio=ratio)
    return smooth_(o)
def smooth_(o,angle=None):
    active(o)
    if angle is None: bpy.ops.object.shade_smooth()
    else: bpy.ops.object.shade_smooth_by_angle(angle=math.radians(angle))
    return o
def join(name,objs):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active=objs[0]
    if len(objs)>1: bpy.ops.object.join()
    o=bpy.context.view_layer.objects.active; o.name=name; o.data.name=name; return o
def paint(o,fn):
    "fn(co,normal)->(r,g,b) linear or '#hex'. Writes vertex colour layer Col."
    me=o.data; c=me.color_attributes.get('Col') or me.color_attributes.new('Col','FLOAT_COLOR','POINT')
    for i,v in enumerate(me.vertices):
        k=fn(v.co,v.normal); k=_lin(k) if isinstance(k,str) else k; c.data[i].color=(*k[:3],1)
    me.color_attributes.active_color=c; return o
def mix(a,b,t):
    a=_lin(a) if isinstance(a,str) else a; b=_lin(b) if isinstance(b,str) else b; t=max(0,min(1,t)); return [x+(y-x)*t for x,y in zip(a,b)]
def ao(objs,strength=.7,dist=1.2,rays=24):
    "Bake soft contact shade into vertex colours by ray casting against all given objects."
    from mathutils.bvhtree import BVHTree
    vs=[];fs=[]
    for o in objs:
        b=len(vs); vs+=[o.matrix_world@v.co for v in o.data.vertices]; fs+=[[b+i for i in p.vertices] for p in o.data.polygons]
    t=BVHTree.FromPolygons(vs,fs); rnd=random.Random(5)
    dirs=[Vector((rnd.gauss(0,1),rnd.gauss(0,1),rnd.gauss(0,1))).normalized() for _ in range(rays)]
    for o in objs:
        me=o.data; c=me.color_attributes.get('Col')
        if not c: paint(o,lambda p,n:(1,1,1)); c=me.color_attributes['Col']
        R=o.matrix_world.to_3x3()
        for i,v in enumerate(me.vertices):
            n=(R@v.normal).normalized(); p=o.matrix_world@v.co+n*.01; h=0
            for d in dirs:
                d=d if d.dot(n)>0 else -d; r=t.ray_cast(p,d,dist)
                if r[0] is not None: h+=1-r[3]/dist
            k=1-strength*h/rays; q=c.data[i].color; c.data[i].color=(q[0]*k,q[1]*k,q[2]*k,1)
def tris(): return sum(len(p.vertices)-2 for o in bpy.data.objects if o.type=='MESH' for p in o.data.polygons)
def export(path,anim=True):
    os.makedirs(os.path.dirname(path),exist_ok=True)
    bpy.ops.export_scene.gltf(filepath=path,export_format='GLB',export_yup=True,export_apply=not anim,export_animations=anim,export_vertex_color='ACTIVE',export_all_vertex_colors=False,export_extras=True)
    print('EXPORTED',os.path.basename(path),tris(),'tris',os.path.getsize(path)//1024,'KB')
def preview(png,dist=6,height=2.5,target=(0,0,1),angle=35,size=700):
    "Quick look render so you can SEE the model."
    s=bpy.context.scene; cam=bpy.data.objects.new('cam',bpy.data.cameras.new('cam')); s.collection.objects.link(cam); a=math.radians(angle); t=Vector(target)
    cam.location=t+Vector((math.sin(a)*dist,-math.cos(a)*dist,height)); cam.rotation_euler=(t-cam.location).to_track_quat('-Z','Y').to_euler(); s.camera=cam
    L=bpy.data.objects.new('sun',bpy.data.lights.new('sun','SUN')); s.collection.objects.link(L); L.data.energy=3; L.rotation_euler=(.8,.2,.6)
    w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.35,.42,.5,1)
    ids=[x.identifier for x in s.render.bl_rna.properties['engine'].enum_items]; s.render.engine=next((e for e in ids if 'EEVEE' in e),ids[0])
    s.render.resolution_x=s.render.resolution_y=size; s.render.filepath=png; bpy.ops.render.render(write_still=True)
    for o in (cam,L): bpy.data.objects.remove(o)
