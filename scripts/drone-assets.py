"""Regenerate from repository root with blender -b --factory-startup -P scripts/drone-assets.py."""
import bpy
import json
import math
import random
from pathlib import Path

bpy.ops.wm.read_factory_settings(use_empty=True)
assets = {}


def part(color, location, size, sides=0, taper=1.0, yaw=0.0, tilt=0.0):
    if sides:
        bpy.ops.mesh.primitive_cone_add(vertices=sides, radius1=.5, radius2=.5*taper, depth=1)
    else:
        bpy.ops.mesh.primitive_cube_add(size=1)
    obj = bpy.context.object
    obj.location = location
    obj.scale = size
    obj.rotation_euler = (tilt, 0, yaw)
    obj["paint"] = color
    material = bpy.data.materials.get(color) or bpy.data.materials.new(color)
    material.diffuse_color = tuple((n/255)**2.2 for n in bytes.fromhex(color)) + (1,)
    obj.data.materials.append(material)


def export(name):
    # One indexed, colored mesh per model. Convert Blender Z-up to Three Y-up.
    bpy.context.view_layer.update()
    points, faces = [], []
    for obj in bpy.context.scene.objects:
        if obj.get("exported"):
            continue
        offset = len(points)//3
        for vertex in obj.data.vertices:
            x,y,z = obj.matrix_world @ vertex.co
            points.extend(round(c*1000) for c in (x,z,-y))
        obj.data.calc_loop_triangles()
        faces.append([obj["paint"], [offset+i for tri in obj.data.loop_triangles for i in tri.vertices]])
        obj["exported"] = True
        obj.name = name
    assets[name] = [points, faces]


# Four swept arms, motor nacelles, amber sun shield and forward stereo cameras.
for x in [-1,1]:
    for y in [-1,1]:
        part("203341", (.17*x,.14*y,0), (.42,.062,.055), yaw=.69*x*y)
        part("f4f0cf", (.205*x,.17*y,.035), (.15,.047,.025), yaw=.69*x*y)
        part("233142", (.32*x,.26*y,.026), (.15,.15,.12), 8,.84)
        part("f7a52a", (.32*x,.26*y,.087), (.14,.14,.042), 8,.9)
        part("7ef7ee", (.32*x,.26*y,-.036), (.078,.078,.024), 8)
    part("182c40", (.128*x,0,-.113), (.033,.28,.038))
    part("ff9731", (.128*x,0,-.066), (.03,.095,.084))
part("172937", (0,0,-.006), (.47,.43,.15), 10,1.05)
part("fff0c9", (0,0,.061), (.5,.47,.066), 10,.98)
part("d9790b", (0,0,.1), (.51,.48,.03), 10,.98)
part("ffc449", (0,0,.145), (.4,.37,.09), 10,.72)
part("ffe893", (0,0,.196), (.27,.25,.021), 10,.9)
# Broad straw brim with a woven edge, terracotta ribbon and a pinched crown.
part("a96620", (0,.026,.176), (.693,.648,.027), 16,1.01)
part("ffcb5e", (0,.026,.208), (.70,.654,.044), 16,.81)
part("ffda71", (0,.026,.253), (.423,.405,.08), 14,.91)
part("b82e1e", (0,.026,.276), (.433,.415,.074), 14,.96)
part("ecad39", (0,.026,.342), (.407,.385,.087), 14,.80)
part("ffdd78", (0,.026,.389), (.326,.31,.019), 14,.92)
part("e3a337", (0,.026,.4), (.14,.205,.006), 10)
for n in range(14):
    a = math.tau*n/14
    part("eba73b", (.268*math.cos(a),.026+.25*math.sin(a),.23), (.049,.015,.004), yaw=a)
part("172635", (0,-.207,.04), (.292,.086,.128), tilt=-.45)
for x in [-1,1]:
    part("50faff", (.071*x,-.25,.067), (.072,.024,.06), tilt=-.45)
export("drone")

# A patch of grain with irregular height, blade angle and seed heads.
rng = random.Random(37)
for i in range(7):
    for j in range(7):
        x,y = [(n-3)*.124+rng.uniform(-.04,.04) for n in (i,j)]
        h = rng.uniform(.28,.5)
        part(rng.choice(["cd8c22","f5ab2c","df9321"]), (x,y,.1+h/2), (.026,.026,h))
        part(rng.choice(["ffb334","ffd559","ffdb77"]), (x,y,h+.14), (.079,.079,.2), 5,.58,tilt=rng.uniform(-.25,.25))
        part("f5cc63", (x,y+.044,.1+h*.65), (.03,.023,.21), tilt=-.65)
export("grain")
Path("app/drone-meshes.json").write_text(json.dumps(assets,separators=(",",":")))
