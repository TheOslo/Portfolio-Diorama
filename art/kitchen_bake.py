"""Bake indirect sun separately from window fill and artificial light. Blender 4.5."""
from pathlib import Path
import os
import sys
import bpy
import numpy as np
from mathutils import Vector

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / 'art'))
from kitchen import SIZE, GUTTER

scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.cycles.max_bounces = 5
scene.cycles.diffuse_bounces = 4
scene.cycles.sample_clamp_indirect = 5
scene.cycles.use_adaptive_sampling = False
scene.cycles.samples = 16
scene.world.node_tree.nodes['Background'].inputs[1].default_value = 1.22

def softbox(name, position, towards, color, power, width, height):
    data = bpy.data.lights.new(name,'AREA')
    data.shape='RECTANGLE'
    data.size=width
    data.size_y=height
    data.energy=power
    data.color=color
    obj=bpy.data.objects.new(name,data)
    scene.collection.objects.link(obj)
    obj.location=position
    obj.rotation_euler=Vector(towards).to_track_quat('-Z','Y').to_euler()

# Soft sources only in the bake. The narrow strip is recessed behind the shelf lip.
softbox('West skylight',(-4.22,4.08,1.84),(1,0,-.24),(.77,.90,1),72,2.75,1.6)
softbox('Garden bounce',(-4.24,4.08,.53),(1,0,.52),(.79,1,.65),18,2.75,.42)
softbox('North skylight',(-2.94,7.64,1.72),(0,-1,-.18),(.81,.92,1),32,.8,1.92)
softbox('Worktop strip',(-1.72,6.99,1.975),(0,-.03,-1),(1,.86,.67),5.5,1.43,.07)
dining=bpy.data.objects['Dining']
dining.data.energy=21
dining.data.size=.51
dining.data.color=(1,.90,.77)
sun=bpy.data.objects['West sun']
sun.data.color=(1,.913,.773)

# Local view for glazing on the appliances, plated hardware and crockery.
cam=bpy.data.objects['inside']
cam.location=(-2.07,4.86,1.54)
scene.camera=cam
scene.render.resolution_x,scene.render.resolution_y=256,128
scene.render.image_settings.file_format='HDR'
scene.render.filepath=str(ROOT/'public/models/kitchen.hdr')
bpy.ops.render.render(write_still=True)

# Sample the real scene from a white copy of just the atlas faces. Rays can hit
# the actual timber, tile, upholstery etc. The receiver itself never blocks light.
verts,faces,uvs=[],[],[]
for obj in list(scene.objects):
    if obj.type!='MESH' or 'Kitchen' not in obj.data.uv_layers:
        continue
    mesh=obj.data
    uv=mesh.uv_layers['Kitchen'].data
    for face in mesh.polygons:
        if uv[face.loop_start].uv.x==0:
            continue
        first=len(verts)
        for i in face.loop_indices:
            verts.append(mesh.vertices[mesh.loops[i].vertex_index].co + face.normal*.001)
            uvs.append(tuple(uv[i].uv))
        faces.append(tuple(range(first,len(verts))))
mesh=bpy.data.meshes.new('Kitchen receivers')
mesh.from_pydata(verts,[],faces)
mesh.update()
uvmap=mesh.uv_layers.new(name='Atlas')
uvmap.data.foreach_set('uv',[v for uv in uvs for v in uv])
obj=bpy.data.objects.new('Irradiance',mesh)
scene.collection.objects.link(obj)
for key in ('shadow','diffuse','transmission','glossy','volume_scatter'):
    setattr(obj,'visible_'+key,False)
bpy.ops.object.select_all(action='DESELECT')
obj.select_set(True)
bpy.context.view_layer.objects.active=obj
mat=bpy.data.materials.new('White receiver')
mat.use_nodes=True
mesh.materials.append(mat)
nodes=mat.node_tree.nodes
white=nodes.new('ShaderNodeBsdfDiffuse')
white.inputs[0].default_value=(1,1,1,1)
mat.node_tree.links.new(white.outputs[0],nodes['Material Output'].inputs[0])
target=nodes.new('ShaderNodeTexImage')
target.image=bpy.data.images.new('Diffuse light',SIZE,SIZE,float_buffer=True,alpha=False)
target.image.colorspace_settings.name='Non-Color'
nodes.active=target

def bake(kind,samples):
    scene.cycles.samples=samples
    sun.hide_render=(kind=='DIRECT')
    print('Baking',kind,len(faces),'faces',samples,'samples',flush=True)
    bpy.ops.object.bake(type='DIFFUSE',pass_filter={kind},use_clear=True,
                        margin=GUTTER,margin_type='EXTEND',target='IMAGE_TEXTURES')
    pixels=np.empty(SIZE*SIZE*4,dtype=np.float32)
    target.image.pixels.foreach_get(pixels)
    pixels=pixels.reshape((SIZE,SIZE,4))
    print(kind, np.percentile(pixels[:,:,:3],[25,50,75,90,99,100]),flush=True)
    return pixels

samples=int(os.environ.get('KITCHEN_SAMPLES',192))
# The direct pass has no sun. The indirect pass has the same west sun as Three.
direct=bake('DIRECT',samples)
indirect=bake('INDIRECT',samples)
result=direct+indirect
if np.median(result[:,:,:3])<.001:
    raise ValueError('Missing diffuse bake')
# A small separable filter operates within the extended UV borders.
for axis in (0,1):
    for i in range(7):
        result=(np.roll(result,1,axis)+2*result+np.roll(result,-1,axis))*.25
result[:,:,:3]=np.clip(result[:,:,:3]/3,0,1)
result[:,:,3]=1
target.image.pixels.foreach_set(result.ravel())
scene.view_settings.view_transform='Standard'
scene.render.image_settings.file_format='JPEG'
scene.render.image_settings.color_mode='RGB'
scene.render.image_settings.quality=96
target.image.save_render(str(ROOT/'public/models/kitchen.jpg'),scene=scene)
