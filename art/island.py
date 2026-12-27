"""Build the editable island and its web mesh in Blender 4.5. All dimensions are metres."""
import bpy
import bmesh
import json
import math
import os
import random
import sys
from pathlib import Path
from collections import defaultdict
from math import sin, cos, pi, tau
from mathutils import Vector, Euler
from mathutils.bvhtree import BVHTree

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "art"))
from details import dress
from kitchen import charts, LOCAL

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version = 0
scene = bpy.context.scene
scene.unit_settings.system = "METRIC"
rng = random.Random(152)
layout = json.loads((ROOT / "test-results/layout.json").read_text())
# Surface roughness and metallic fraction. Paint covers the steel, including its corrugations.
finishes = {
    "Cladding": (.47, .06), "Flatweave": (.97,0), "Throw": (.92,0),
    "Marine paint": (.47, .06), "Lacquer": (.39, .02), "Graphite": (.38, .34),
    "Nickel": (.25, .85), "Brass": (.3, .79), "Glass": (.09, .0),
    "Porcelain": (.21, 0), "Cotton": (.88, 0), "Oak": (.49, 0),
    "Oiled teak": (.56, 0), "Enamel": (.24, .08), "Paper": (.76, 0),
    "Limewash": (.86, 0), "Sandstone": (.84, 0), "Meadow": (.93, 0), "Grass": (.82, 0),
    "Leaf": (.59, 0), "Bloom": (.7, 0), "Bark": (.87, 0), "Earth": (.95, 0),
    "Display": (.18, .13), "Diffuser": (.37, 0), "Weave": (.97, 0),
}
materials = {}
for name, (rough, metal) in finishes.items():
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    shader = nodes.get("Principled BSDF")
    tint = nodes.new("ShaderNodeVertexColor")
    tint.layer_name = "Daylight"
    tint.location = (-450, 200)
    mat.node_tree.links.new(tint.outputs["Color"], shader.inputs["Base Color"])
    shader.inputs["Metallic"].default_value = metal
    shader.inputs["Roughness"].default_value = rough
    if name == "Glass":
        shader.inputs["Alpha"].default_value = .16
    if name == "Diffuser":
        shader.inputs["Emission Color"].default_value = (1, .84, .6, 1)
        shader.inputs["Emission Strength"].default_value = 1.8
    materials[name] = mat

def linear(col):
    return tuple(((int(col[i:i+2], 16)/255+.055)/1.055)**2.4 for i in (1, 3, 5))

def zup(v):
    return Vector((v[0], -v[2], v[1]))

def as_mesh(bm):
    bm.verts.ensure_lookup_table()
    bm.verts.index_update()
    result = [v.co.copy() for v in bm.verts], [tuple(v.index for v in f.verts) for f in bm.faces]
    bm.free()
    return result

def rounded(size, radius, steps):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts:
        for i in range(3):
            v.co[i] *= size[i]
    if radius:
        bmesh.ops.bevel(bm, geom=list(bm.edges), affect='EDGES', offset=min(min(size)*.46, radius),
                        segments=steps, profile=.5)
    return as_mesh(bm)

def lathe(profile, n=16, phase=0, irregular=0):
    # Rings follow the surface from bottom centre to outer rim and back to the middle.
    verts, faces = [], []
    noise = [1+rng.uniform(-irregular, irregular) for _ in range(n)]
    for row,(rad, y) in enumerate(profile):
        for i in range(n):
            a = phase+tau*i/n
            verts.append(Vector((sin(a)*rad*noise[i], y, cos(a)*rad*noise[i])))
            if row:
                j = (row-1)*n+i
                k = (row-1)*n+(i+1)%n
                faces.append((j, k, k+n, j+n))
    last = len(verts)-n
    faces.extend([tuple(reversed(range(n))), tuple(range(last, last+n))])
    return verts, faces

def foliage():
    # Paired folded halves curl outwards along a raised midrib.
    vs, fs = [], []
    for y,z,w,fold in [(0,0,.04,.015),(.27,.10,.36,.075),(.58,.24,.50,.10),
                       (.86,.43,.29,.051),(1,.66,.006,0)]:
        i = len(vs)
        vs.extend([Vector((-w,y,z)), Vector((0,y+fold*.45,z+fold)), Vector((w,y,z))])
        if i:
            fs.extend([(i-3,i-2,i+1,i), (i-2,i-1,i+2,i+1)])
    return vs,fs

def ico(detail):
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=detail, radius=.55)
    return as_mesh(bm)

balls = {i:ico(i) for i in (1,2)}
def surface(shape, size, finish, bevel):
    w,h,d = size
    if shape in ("box","soft","glass","lawn"):
        radius = bevel if bevel is not None else min(min(size)*.2, .018)
        steps = 2 if radius > .009 else 1
        if shape == "soft":
            radius = min(.12, min(size)*.42)
            steps = 3
        if finish in ("Marine paint","Oak","Oiled teak") and min(size)<.085:
            steps = 1
        if shape == "glass":
            radius = 0
        if shape == "lawn" or finish == "Earth":
            radius = .065
        verts, faces = rounded(size, radius, steps)
        if finish == "Cotton" and shape == "soft":
            for v in verts:
                ratios = [min(1, abs(2*v[i]/size[i])) for i in range(3)]
                for i in range(3):
                    v[i] *= 1 + .095*(1-ratios[(i+1)%3]**3)*(1-ratios[(i+2)%3]**3)
        if finish=="Cotton" and shape=='soft' and .3<h<.8:
            for v in verts:
                # Taper the upper shoulders, flare the armrests, cup the office chair back.
                if w<.18 and d>.5:
                    v.x += .066*(2*v.z/d)**2
                    v.z *= 1+.10*v.y/h
                elif w<.3 and d>.9:
                    v.x *= 1+.3*v.y/h
                    v.y -= .06*(v.z/d+.5)
                else:
                    v.x *= 1-.08*v.y/h
        if finish in ("Oak","Oiled teak") and h > 3*max(w,d) and h<.85:
            for v in verts:
                if v.y<0:
                    v.x *= .70
                    v.z *= .70
        return verts, faces
    if shape == "leaf":
        verts, faces = foliage()
    elif shape in ("rock", "crown"):
        verts, faces = balls[2 if shape == "crown" or (shape=="rock" and w>.32) else 1]
        verts = [v*rng.uniform(.89,1.09) for v in verts]
    elif shape == "stone":
        verts, faces = lathe([(.44,-.5),(.51,-.24),(.50,.23),(.45,.5)], 10, .29, .105)
    elif shape == "pot":
        verts, faces = lathe([(.30,-.5),(.36,-.46),(.49,.19),(.48,.39),(.51,.41),
                              (.51,.5),(.445,.5),(.43,.27)], 12)
    elif shape == "shade":
        verts, faces = lathe([(.483,-.5),(.5,-.46),(.455,-.07),(.38,.21),
                              (.265,.405),(.105,.5)], 24)
    elif shape == "plate":
        verts, faces = lathe([(.28,-.5),(.33,-.47),(.49,.23),(.50,.43),(.485,.48),(.47,.5),
                              (.455,.43),(.43,.3),(.358,.015),(.35,-.018),(.33,-.08),(.24,-.11)], 40)
    elif shape in ("cone","peak"):
        verts, faces = lathe([(.5,-.5),(.001,.5)], 4 if shape=="peak" else 9)
    elif shape == "cylinder":
        verts, faces = lathe([(.55,-.5),(.4,.5)], 9)
    else:
        verts, faces = lathe([(.456,-.5),(.5,-.42),(.5,.42),(.456,.5)], 16)
    return [Vector((v.x*w,v.y*h,v.z*d)) for v in verts], faces

# Local metric UVs keep wood grain along each individual board.
batches = defaultdict(list)
def place(section, finish, color, pos, size, rotation=(0,0,0), shape="box", bevel=None, custom=None):
    vertices, faces = custom or surface(shape,size,finish,bevel)
    rot = Euler(rotation, 'ZYX').to_matrix()
    world = [zup(rot @ v + Vector(pos)) for v in vertices]
    axes = sorted(range(3), key=lambda i: -size[i])
    origin = rng.random(), rng.random()
    rgb = linear(color)
    for indices in faces:
        xyz = [world[i] for i in indices]
        normal = (xyz[1]-xyz[0]).cross(xyz[2]-xyz[0]).normalized()
        if normal.length < .8:
            continue
        local_n = rot.transposed() @ Vector((normal.x,normal.z,-normal.y))
        drop = max(range(3),key=lambda i:abs(local_n[i]))
        a,b = [i for i in axes if i!=drop]
        uv = [(vertices[i][a]+origin[0],vertices[i][b]+origin[1]) for i in indices]
        if finish in ("Cladding","Limewash"):
            uv = [(v.x-v.y, v.z) for v in xyz]
        if finish == "Flatweave":
            uv = [(v.x+1.65,-v.y-4.91) for v in xyz]
        brightness = [1.0]*len(indices)
        if shape=="leaf":
            brightness = [.56+.57*v.y/size[1] for v in (vertices[i] for i in indices)]
        elif finish=="Leaf":
            brightness = [.81+.56*(v.z-pos[1])/size[1] for v in xyz]
        pigment = rgb
        if shape=="plate" and len(indices)==4:
            band = indices[0]//40
            if band in (3,7):
                pigment = linear('#26657f')
            if band in (4,8):
                pigment = linear('#f1fbec')
        batches[section,finish].append((xyz,normal,uv,pigment,brightness))

oak = ['#efc18a','#e7b477','#f1c68f','#ebbd86']
steel = ['#17467c','#245e99','#133b69','#275990']
for part in layout:
    p, s, r = part['position'], part['scale'], part['rotation']
    x,y,z = p
    w,h,d = s
    group, col, shape = part['section'], part['color'], part['shape']
    finish, bevel = 'Paper', None
    if shape=='glass':
        finish, col = 'Glass','#9ed6f8'
    elif shape=='lawn':
        finish, col = 'Meadow','#80b52e'
    elif shape=='stone':
        finish = 'Sandstone'
    elif col in ('#845337','#ac7044','#614125'):
        finish = 'Earth'
    elif shape=='leaf':
        finish = 'Bloom' if col.startswith('#ff') else 'Leaf'
    elif group=='Garden':
        if shape=='rock':
            finish = 'Bloom' if w<.18 else 'Sandstone' if col in ('#9e9e92','#c3bfb1','#777d7c') else 'Leaf'
            if finish=='Sandstone':
                col = {'#9e9e92':'#b6b4ac','#c3bfb1':'#e5ded2','#777d7c':'#999d9d'}[col]
        elif shape=='cylinder' and w>.08:
            finish = 'Bark'
        elif shape=='cone' and w<.1:
            continue
        else:
            finish = 'Leaf'
    elif col in steel:
        finish = 'Marine paint'
        col = ['#123d70','#1e5189','#102e54','#205186'][steel.index(col)]
        if h>2.95 and col=='#123d70' and max(w,d)>.36:
            finish,col,bevel = 'Cladding','#22578f',0
    elif group=='House' and col=='#fff9e9':
        finish = 'Limewash' if min(s)<.019 else 'Enamel'
        if finish=='Limewash':
            col='#fff0d9'
    elif col in oak:
        finish = 'Oiled teak' if (group=='House' and x>0 and abs(z)>2.25) else 'Oak'
        col = ['#ebc596','#e3b884','#f0cb9b','#eac18e'][oak.index(col)]
        if group=='House' and y<0 and max(w,d)>6 and finish=='Oak':
            axis = 0 if w>d else 2
            start = p[axis]-s[axis]/2
            stop = start+s[axis]
            while start<stop-.02:
                length = min(stop-start,rng.uniform(1.4,2.9))
                if stop-start-length<.6:
                    length = stop-start
                piece,center = s.copy(),p.copy()
                piece[axis],center[axis] = length-.003,start+length/2
                place(group,finish,col,center,piece,r,bevel=.003)
                start += length
            continue
    elif col in ('#985d37','#c98853','#e9ab70','#bd7843','#834925'):
        finish = 'Oiled teak'
    elif col in ('#ffba13','#ffcf24'):
        finish = 'Lacquer'
    elif col in ('#75bcac','#96dfc9'):
        finish = 'Enamel'
    elif group=='Light fittings' and col=='#fff9e9':
        finish = 'Diffuser'
    elif group=='Kitchen' and shape=='pot' and w>.55:
        finish,shape,r = 'Enamel','shade',[0,0,0]
    elif col=='#68bedd':
        finish,shape = 'Porcelain','plate'
    elif col=='#a4e7fb':
        continue
    elif shape=='pot' or (shape=='disc' and group=='Kitchen' and col!='#233950'):
        finish = 'Porcelain'
    elif shape=='soft' and col!='#232e3d':
        finish = 'Cotton'
    elif group=='Lounge' and col=='#ebd7b2':
        vertices,faces=rounded(s,0,1)
        top=[f for f in faces if all(vertices[i].y>0 for i in f)]
        place(group,'Flatweave',col,p,s,r,custom=(vertices,top))
        continue
    elif group in ('Bedroom','Lounge') and y<.035 and h<.02:
        finish = 'Weave'
    elif col=='#8398a1':
        finish = 'Nickel'
    elif col in ('#1c2838','#93deff','#65b9e3','#3486cd','#1d599f','#205694','#fff9d2'):
        finish = 'Display'
    elif col in ('#233950','#394454','#232e3d','#111d24'):
        if group=='Kitchen' and x==-2.89 and w<.05:
            continue  # the faucet is swept along an arc in details.py
        finish = 'Graphite'
    elif group=='Kitchen' and col in ('#ede8db','#fff9e9'):
        finish = 'Lacquer'
    # Rounded tabletops, sculpted backs and splayed legs stay inside the collision footprint.
    if group in ("Kitchen","Decks") and finish=="Oak" and min(w,d)>.5 and .07<h<.14:
        bevel=.037
    if group=="Kitchen" and finish=="Oak" and abs(h-.29)<.001 and w<.08:
        direction=1 if x>-2.32 else -1
        vertices,faces=rounded(s,.03,3)
        for v in vertices:
            v.x += direction*(.19*v.y + .033*(1-(2*v.z/d)**2))
            v.z *= 1+.13*v.y
        place(group,finish,col,p,s,r,custom=(vertices,faces))
        continue
    if group=="Kitchen" and finish=="Oiled teak" and abs(h-.41)<.001:
        r=[-.09 if (z+3.79)%1.1>.55 else .09,0,.095 if x>-2.32 else -.095]
    place(group,finish,col,p,s,r,shape,bevel)
dress(place)

# Bake short-range ambient visibility into vertex colours. Glazing transmits daylight.
# Only the main receiving planes need a dense grid. Bevels keep their own split normals.
points, polygons = [], []
for (_,finish), faces in batches.items():
    if finish in ('Glass','Diffuser','Grass','Flatweave'):
        continue
    for verts,*_ in faces:
        polygons.append(tuple(range(len(points),len(points)+len(verts))))
        points.extend(verts)
tree = BVHTree.FromPolygons(points,polygons)
spheres = {}
for count in (12,36):
    spheres[count] = [Vector((math.cos(i*2.39996)*math.sqrt(t),math.sin(i*2.39996)*math.sqrt(t),
                               math.sqrt(1-t))) for i in range(count) for t in [(i+.5)/count]]
directions = {}
quick = os.environ.get('ART_DRAFT')=='1'
def occlusion(pt,n,dense):
    count = 36 if dense else 12
    key = (tuple(round(v,2) for v in n),count)
    if key not in directions:
        q = Vector((0,0,1)).rotation_difference(n)
        directions[key] = [q@v for v in spheres[count]]
    start = pt+n*.008
    blocked = 0
    for ray in directions[key]:
        distance = tree.ray_cast(start,ray,1.45)[3]
        if distance is not None:
            blocked += (1-distance/1.45)**2
    # Extend occlusion into sheltered spaces under furniture and near room corners.
    visibility = 1-.90*blocked/count
    return visibility**(1.8 if dense else 1.12)

atlas = charts(batches)
collections = {}
for (group,finish),faces in batches.items():
    if group not in collections:
        collections[group] = bpy.data.collections.new(group)
        scene.collection.children.link(collections[group])
    vertices,indices,uvs,colors = [],[],[],[]
    secondary = []
    cache = {}
    for vs,n,tex,rgb,lighting in faces:
        chart = atlas.get(id(vs))
        spacing = 0
        if len(vs)==4 and n.z>.999 and min(v.z for v in vs)>-.16:
            if finish=='Meadow':
                spacing=.151
            elif finish in ('Oak','Oiled teak','Weave','Sandstone'):
                spacing=.16
        if len(vs)==4 and finish in ('Limewash','Lacquer','Marine paint') and n.z>-.1 and (finish!='Marine paint' or abs(n.z)<.01):
            spacing=.224
        if len(vs)==4 and finish=='Marine paint' and abs(n.z)>.99 and min((vs[1]-vs[0]).length,(vs[-1]-vs[0]).length)>.32:
            spacing=.37
        dense = spacing and min((vs[1]-vs[0]).length,(vs[-1]-vs[0]).length)>.075 and max((vs[1]-vs[0]).length,(vs[-1]-vs[0]).length)>.32
        def vertex(v,uv,light,light_uv):
            key = (tuple(v),tuple(n))
            shade = cache.get(key)
            if shade is None:
                shade = 1 if quick or finish in ('Glass','Diffuser','Bloom','Display','Grass','Flatweave','Cladding') else occlusion(v,n,dense)
                if finish=='Marine paint' and v.z>=3.34 and n.z>.99:
                    shade = max(shade,.76)
                cache[key] = shade
            # Avoid multiplying the Cycles solution by the earlier proximity bake.
            if (group.startswith('Kitchen') and finish not in ('Porcelain','Leaf','Earth')) or (group=='House' and finish in ('Limewash','Marine paint','Oak','Graphite') and -4.01<v.x<.31 and v.z<3.26):
                blend = min(1,max(0,(v.y-.7)/1.4))
                shade += (1-shade)*blend*(.84 if chart else .38)
            secondary.append(light_uv if light_uv is not None else (0,0))
            vertices.append(v)
            uvs.append(uv)
            colors.append(tuple(min(1,c*shade*light) for c in rgb)+(1,))
        offset = len(vertices)
        if dense:
            nx,ny = [math.ceil((vs[i]-vs[0]).length/spacing) for i in (1,3)]
            for j in range(ny+1):
                for i in range(nx+1):
                    u,v = i/nx,j/ny
                    pt = vs[0].lerp(vs[1],u).lerp(vs[3].lerp(vs[2],u),v)
                    uv = tuple(tex[0][k]+(tex[1][k]-tex[0][k])*u+(tex[3][k]-tex[0][k])*v for k in (0,1))
                    light_uv = chart[0].lerp(chart[1],u).lerp(chart[3].lerp(chart[2],u),v) if chart else None
                    vertex(pt,uv,1,light_uv)
                    if i and j:
                        k = len(vertices)-1
                        indices.append((k-nx-2,k-nx-1,k,k-1))
        else:
            for k,(v,uv,light) in enumerate(zip(vs,tex,lighting)):
                vertex(v,uv,light,chart[k] if chart else None)
            indices.append(tuple(range(offset,len(vertices))))
    mesh = bpy.data.meshes.new(group+" | "+finish)
    mesh.from_pydata(vertices,[],indices)
    mesh.update()
    uvmap = mesh.uv_layers.new(name="Grain")
    attr = mesh.color_attributes.new(name="Daylight",type='FLOAT_COLOR',domain='POINT')
    attr.data.foreach_set('color',[v for rgba in colors for v in rgba])
    uvmap.data.foreach_set('uv',[v for loop in mesh.loops for v in uvs[loop.vertex_index]])
    # Keep a matching attribute layout for materials shared across room batches.
    if any(pair[0] for pair in secondary) or finish in ('Oak','Oiled teak','Marine paint','Cotton','Weave','Paper'):
        lightmap = mesh.uv_layers.new(name="Kitchen")
        lightmap.data.foreach_set('uv',[v for loop in mesh.loops for v in secondary[loop.vertex_index]])
        mesh.uv_layers.active_index=0
    obj = bpy.data.objects.new(mesh.name,mesh)
    collections[group].objects.link(obj)
    mat = materials[finish]
    if group.startswith("Kitchen") and finish in LOCAL:
        name="Kitchen "+finish
        if name not in materials:
            materials[name]=mat.copy()
            materials[name].name=name
        mat=materials[name]
    mesh.materials.append(mat)
    if finish in ('Glass','Grass','Flatweave'):
        obj.visible_shadow = False
    print(group,finish,len(vertices),flush=True)

from lighting import daylight
daylight(scene, ROOT, quick)
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/("test-results/draft.blend" if quick else "art/Island.blend")),
                           compress=True)
bpy.ops.export_scene.gltf(filepath=str(ROOT/"test-results/island.glb"),export_format='GLB',
    export_vertex_color='ACTIVE',export_yup=True,export_lights=False,export_cameras=False,
    export_extras=False,export_materials='EXPORT')
