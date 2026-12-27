"""The web renderer uses these two Cycles panoramas as local reflection probes."""
import bpy
import math
from mathutils import Vector

def daylight(scene, root, quick):
    scene.render.engine = 'CYCLES'
    scene.cycles.samples = 8
    scene.cycles.max_bounces = 4
    scene.cycles.use_denoising = True
    scene.render.resolution_x = 512
    scene.render.resolution_y = 256
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = 'HDR'
    scene.world = bpy.data.worlds.new("Blue afternoon")
    scene.world.use_nodes = True
    background = scene.world.node_tree.nodes.get("Background")
    background.inputs[0].default_value = (.48,.75,1,1)
    background.inputs[1].default_value = 1.04
    def light(name,kind,position,power,color):
        lamp = bpy.data.lights.new(name,kind)
        obj = bpy.data.objects.new(name,lamp)
        scene.collection.objects.link(obj)
        obj.location = position
        lamp.energy, lamp.color = power, color
        return obj
    sun = light('West sun','SUN',(-12,6,15),3.1,(1,.92,.78))
    sun.rotation_euler = (-sun.location).to_track_quat('-Z','Y').to_euler()
    sun.data.angle = .10
    for name,x,y,height,watts in [('Dining',-2.32,3.79,2,58),('Lounge',-1.76,-4.35,2.92,78),
                                 ('Studio',4.85,-.25,2.92,76),('Hall',-1.6,0,2.96,45)]:
        fill = light(name,'AREA',(x,y,height),watts,(1,.85,.69))
        fill.data.shape='DISK'
        fill.data.size = .4 if name=='Dining' else 1.4
    for name,position in [('garden',(-6.3,0,1.65)),('inside',(-2,1,1.55))]:
        data = bpy.data.cameras.new(name)
        obj = bpy.data.objects.new(name,data)
        scene.collection.objects.link(obj)
        obj.location = position
        obj.rotation_euler = (math.pi/2,0,0)
        data.type='PANO'
        data.panorama_type='EQUIRECTANGULAR'
        scene.camera = obj
        scene.render.filepath = str(root/'public/models'/(name+'.hdr'))
        if not quick:
            bpy.ops.render.render(write_still=True)
    data = bpy.data.cameras.new("West walkway")
    obj = bpy.data.objects.new(data.name,data)
    scene.collection.objects.link(obj)
    obj.location = (-9.12,0,1.62)
    obj.rotation_euler = Vector((1,0,-.085)).to_track_quat('-Z','Y').to_euler()
    data.lens = 23.5
    scene.camera = obj
    scene.render.resolution_x,scene.render.resolution_y = 1366,768
    scene.render.image_settings.file_format = 'PNG'
    scene.render.filepath = '//walkway.png'
    scene.cycles.samples = 48
