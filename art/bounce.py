"""Render the furnishing shadows and indirect daylight once, in floor-plan space."""
import bpy
from pathlib import Path

scene = bpy.context.scene
# White diffuse receiver is only visible to the camera. Ray bounces see the real oak below it.
for obj in scene.objects:
    if obj.type == 'MESH':
        obj.visible_camera = False
    if obj.type == 'LIGHT' and obj.data.type == 'SUN':
        # Direct sunlight is shadowed live in Three. Keep skylight and the practical fixtures here.
        obj.hide_render = True

mat = bpy.data.materials.new("Diffuse receiver")
mat.use_nodes = True
nodes = mat.node_tree.nodes
diffuse = nodes.new("ShaderNodeBsdfDiffuse")
diffuse.inputs["Color"].default_value = (1,1,1,1)
mat.node_tree.links.new(diffuse.outputs[0],nodes.get("Material Output").inputs[0])
bpy.ops.mesh.primitive_plane_add(size=16, location=(0,0,.029))
receiver = bpy.context.object
receiver.data.materials.append(mat)
for key in ['diffuse','glossy','transmission','shadow','volume_scatter']:
    setattr(receiver,'visible_'+key, False)

bpy.ops.object.camera_add(location=(0,0,12))
scene.camera = bpy.context.object
scene.camera.data.type = 'ORTHO'
scene.camera.data.ortho_scale = 16
scene.cycles.samples = 24
scene.cycles.max_bounces = 3
scene.cycles.use_denoising = True
scene.render.resolution_x = scene.render.resolution_y = 1024
scene.view_settings.view_transform = 'Standard'
scene.render.image_settings.file_format = 'JPEG'
scene.render.image_settings.quality = 96
scene.render.image_settings.color_mode = 'RGB'
scene.render.filepath = str(Path(__file__).resolve().parent.parent / 'public/models/daylight.jpg')
bpy.ops.render.render(write_still=True)
