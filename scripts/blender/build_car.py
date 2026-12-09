"""Build the original ANII 27 car. Run with Blender 4.2+ in background mode."""
import argparse
import math
import sys
from pathlib import Path

import bpy
import _cycles
from mathutils import Vector

parser = argparse.ArgumentParser()
parser.add_argument("--out", required=True)
parser.add_argument("--poster", required=True)
parser.add_argument("--source", default="assets/source/apex-car.blend")
parser.add_argument("--model-only", action="store_true", help="Export the model without rendering a poster")
parser.add_argument("--no-denoise", action="store_true", help="For Blender builds without OpenImageDenoise")
args = parser.parse_args(sys.argv[sys.argv.index("--") + 1:])
for filename in (args.out, args.poster, args.source):
    Path(filename).resolve().parent.mkdir(parents=True, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

car = bpy.data.objects.new("ANII 27 | car root", None)
scene.collection.objects.link(car)
parent = car

def material(name, color, metallic=0, roughness=.34, coat=0):
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*color, 1)
    mat.use_nodes = True
    shader = mat.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Base Color"].default_value = (*color, 1)
    shader.inputs["Metallic"].default_value = metallic
    shader.inputs["Roughness"].default_value = roughness
    shader.inputs["Coat Weight"].default_value = coat
    return mat

red = material("Vermilion lacquer", (.62, .012, .028), .53, .24, .35)
dark = material("Graphite lacquer", (.025, .034, .049), .65, .25, .32)
carbon = material("Satin carbon", (.016, .02, .027), .29, .35)
white = material("Warm white", (.85, .88, .92), .22, .28)
rubber = material("Slick rubber", (.018, .020, .024), .05, .53)
sidewall = material("Sidewall rubber", (.028, .031, .037), .06, .48)
alloy = material("Machined alloy", (.29, .34, .39), .84, .25)
metal = material("Gunmetal", (.064, .076, .088), .8, .27)
seat = material("Cockpit padding", (.01, .011, .014), 0, .63)
light = material("Rear rain light", (.57, .006, .019), .22, .28)
shader = light.node_tree.nodes.get("Principled BSDF")
shader.inputs["Emission Color"].default_value = (.8, .008, .018, 1)
shader.inputs["Emission Strength"].default_value = .65

def finish(obj, name, mat, bevel=0, smooth=False, use_parent=True):
    obj.name = name
    if mat:
        obj.data.materials.append(mat)
    if use_parent:
        obj.parent = parent
    if smooth:
        for poly in obj.data.polygons:
            poly.use_smooth = True
    if bevel:
        mod = obj.modifiers.new("Edge radii", "BEVEL")
        mod.width, mod.segments = bevel, 3
        mod = obj.modifiers.new("Weighted normals", "WEIGHTED_NORMAL")
        mod.keep_sharp = True
    return obj

def mesh(name, verts, faces, mat, bevel=0, smooth=False):
    raw = bpy.data.meshes.new(name)
    raw.from_pydata(verts, [], faces)
    raw.update()
    obj = bpy.data.objects.new(name, raw)
    scene.collection.objects.link(obj)
    return finish(obj, name, mat, bevel, smooth)

def box(name, loc, dims, mat, bevel=.02, angle=0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    obj = bpy.context.object
    for vert in obj.data.vertices:
        for i in range(3):
            vert.co[i] *= dims[i]
    obj.rotation_euler.z = angle
    return finish(obj, name, mat, bevel, True)

def cylinder(name, loc, radius, depth, mat, axis="Z", segments=48, bevel=.008):
    bpy.ops.mesh.primitive_cylinder_add(vertices=segments, radius=radius, depth=depth, location=loc)
    obj = bpy.context.object
    if axis == "X":
        obj.rotation_euler.y = math.pi / 2
    elif axis == "Y":
        obj.rotation_euler.x = math.pi / 2
    return finish(obj, name, mat, bevel, True)

def tube(name, points, radius, mat, resolution=4):
    curve = bpy.data.curves.new(name, "CURVE")
    curve.dimensions = "3D"
    curve.resolution_u = 14
    curve.bevel_depth, curve.bevel_resolution = radius, resolution
    curve.use_fill_caps = True
    spline = curve.splines.new("BEZIER")
    spline.bezier_points.add(len(points) - 1)
    for handle, point in zip(spline.bezier_points, points):
        handle.co = point
        handle.handle_left_type = handle.handle_right_type = "AUTO"
    obj = bpy.data.objects.new(name, curve)
    scene.collection.objects.link(obj)
    obj.name = name
    obj.parent = parent
    obj.data.materials.append(mat)
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.convert(target="MESH")
    return bpy.context.object

def rod(name, start, end, radius, mat):
    a, b = Vector(start), Vector(end)
    obj = cylinder(name, (a+b)/2, radius, (b-a).length, mat, segments=16, bevel=.003)
    obj.rotation_euler = (b-a).to_track_quat("Z", "Y").to_euler()
    return obj

def loft(name, stations, mat, side=0, slices=30, subdiv=2):
    # Stations describe longitudinal position and the center, width and height of each section.
    verts = []
    for y, center_x, center_z, width, height in stations:
        for i in range(slices):
            t = 2 * math.pi * i / slices
            verts.append((center_x * side + width * math.cos(t), y, center_z + height * math.sin(t)))
    faces = [tuple(range(slices))]
    for row in range(len(stations) - 1):
        for i in range(slices):
            n = (i + 1) % slices
            a = row * slices
            b = a + slices
            faces.append((a+i, b+i, b+n, a+n))
    end = (len(stations) - 1) * slices
    faces.append(tuple(end + i for i in reversed(range(slices))))
    obj = mesh(name, verts, faces, mat, smooth=True)
    if subdiv:
        sub = obj.modifiers.new("Sculpted surfaces", "SUBSURF")
        sub.levels = sub.render_levels = subdiv
    return obj

def slab(name, poly, lower, upper, mat, bevel=.025):
    count = len(poly)
    verts = [(x, y, z) for z in (lower, upper) for x, y in poly]
    faces = [tuple(reversed(range(count))), tuple(range(count, count * 2))]
    faces += [(i, (i+1)%count, (i+1)%count+count, i+count) for i in range(count)]
    return mesh(name, verts, faces, mat, bevel, True)

def wing(name, stations, mat):
    # Each closed airfoil section has a subtly cambered top and a thin trailing edge.
    profile = [(0, .18), (.09, .63), (.28, .78), (.53, .64), (.79, .36),
               (1, .12), (.91, -.04), (.65, -.28), (.38, -.36), (.11, -.24)]
    verts = [(x, y + u*chord, z+v*thickness+u*slope)
             for x, y, z, chord, thickness, slope in stations for u, v in profile]
    n = len(profile)
    faces = [tuple(range(n))]
    for row in range(len(stations)-1):
        for i in range(n):
            nxt = (i+1)%n
            a, b = row*n, (row+1)*n
            faces.append((a+i, b+i, b+nxt, a+nxt))
    last = (len(stations)-1)*n
    faces.append(tuple(last+i for i in reversed(range(n))))
    return mesh(name, verts, faces, mat, .012, True)

slab("Ground-effect undertray", [
    (-.20,-1.75),(.20,-1.75),(.36,-.76),(.69,-.50),(.77,.68),(.67,1.44),(.47,1.82),
    (-.47,1.82),(-.67,1.44),(-.77,.68),(-.69,-.50),(-.36,-.76)], .092,.167,carbon)
loft("Monocoque", [(-2.09,0,.275,.058,.045),(-2.02,0,.288,.105,.061),
    (-1.76,0,.331,.136,.077),(-1.35,0,.365,.185,.096),(-.94,0,.412,.249,.139),
    (-.57,0,.441,.319,.184),(-.28,0,.411,.341,.193),(.22,0,.352,.334,.172),
    (.69,0,.337,.278,.155),(1.37,0,.307,.201,.126),(1.78,0,.295,.109,.081)], dark)
loft("Scarlet nose cone", [(-2.16,0,.244,.047,.029),(-2.08,0,.278,.101,.050),
    (-1.78,0,.341,.132,.068),(-1.38,0,.383,.168,.088),(-1.0,0,.442,.214,.111),
    (-.78,0,.473,.238,.108),(-.55,0,.489,.194,.082),(-.43,0,.476,.081,.034)], red)
loft("Scarlet engine cover", [(.40,0,.45,.214,.095),(.52,0,.523,.258,.182),
    (.68,0,.552,.242,.250),(.88,0,.504,.213,.248),(1.12,0,.46,.164,.195),
    (1.50,0,.405,.125,.124),(1.84,0,.346,.094,.064)], red)
loft("Air intake housing", [(.39,0,.727,.066,.059),(.45,0,.758,.112,.084),
    (.61,0,.777,.143,.107),(.77,0,.734,.107,.087),(.84,0,.681,.060,.046)], dark, subdiv=1)
cylinder("Air intake opening", (0,.44,.762), .071, .029, seat, "Y")
cylinder("Exhaust collector", (0,1.792,.405), .066, .15, alloy, "Y")
cylinder("Exhaust opening", (0,1.871,.405), .048, .017, seat, "Y")

for sign, side in ((-1,"L"),(1,"R")):
    loft("Radiator sidepod " + side, [(-.62,.35,.312,.110,.055),(-.47,.42,.357,.205,.151),
         (-.27,.455,.373,.244,.170),(.04,.458,.355,.242,.172),(.43,.410,.334,.223,.147),
         (.94,.338,.309,.155,.121),(1.37,.243,.280,.105,.079),(1.66,.198,.282,.055,.052)], dark, sign)
    loft("Sidepod livery " + side, [(-.49,.436,.365,.172,.121),(-.28,.488,.365,.220,.153),
         (.09,.524,.362,.191,.149),(.56,.493,.332,.115,.109),(.95,.439,.282,.045,.040)], red, sign)
    loft("Sidepod intake " + side, [(-.515,.434,.359,.124,.069),(-.496,.447,.360,.152,.078),
         (-.444,.46,.365,.153,.075)], seat, sign, subdiv=1)
    tube("Sidepod white flash " + side, [(sign*.602,-.44,.422),(sign*.687,-.25,.437),
         (sign*.715,.06,.408),(sign*.664,.42,.366),(sign*.44,1,.312)], .016, white)
    tube("Floor edge " + side, [(sign*.32,-1.1,.133),(sign*.70,-.39,.154),
         (sign*.765,.47,.151),(sign*.62,1.28,.154)], .015, red)
    for i in range(4):
        x = sign*(.22 + i*.10)
        box("Diffuser strake " + side, (x,1.56,.138), (.025,.52,.13), carbon)
    for y, front in ((-1.289, True), (1.311, False)):
        x = sign*(.91 if front else .895)
        for z, splay in ((.285,.25),(.50,.34)):
            pickup = (x*.915,y,z-.06)
            rod("Suspension pushrod " + side, (sign*.193,y-splay,z+.006), pickup, .024, metal)
            rod("Wishbone " + side, (sign*.235,y+splay,z+.002), pickup, .025, carbon)
        rod("Steering link " + side, (sign*.20,y+.075,.413),(x*.942,y+.13,.376),.018,alloy)

loft("Cockpit tub", [(-.72,0,.50,.105,.018),(-.54,0,.538,.20,.037),(-.25,0,.554,.236,.041),
    (.14,0,.569,.215,.042),(.36,0,.581,.156,.039),(.46,0,.606,.094,.027)], seat, subdiv=1)
tube("Cockpit lip", [(-.15,.43,.606),(-.23,.10,.599),(-.24,-.29,.578),(-.15,-.58,.55),
    (0,-.65,.547),(.15,-.58,.55),(.24,-.29,.578),(.23,.10,.599),(.15,.43,.606)], .024, carbon)
tube("Halo", [(-.209,.42,.642),(-.257,.20,.764),(-.255,-.19,.796),(-.173,-.464,.785),
    (0,-.561,.77),(.173,-.464,.785),(.255,-.19,.796),(.257,.20,.764),(.209,.42,.642)], .038, dark)
rod("Halo central pillar", (0,-.64,.568),(0,-.546,.773),.035, dark)

wing("Front wing primary", [(-1.11,-2.08,.179,.39,.07,.042),(-.74,-2.18,.151,.46,.073,.087),
    (-.28,-2.26,.157,.48,.071,.06),(.28,-2.26,.157,.48,.071,.06),
    (.74,-2.18,.151,.46,.073,.087),(1.11,-2.08,.179,.39,.07,.042)], red)
for sign, side in ((-1,"L"),(1,"R")):
    for i, mat in enumerate([dark, red, white]):
        x1, x2 = .19+i*.078, 1.07
        stations = [(sign*x1,-1.94+i*.103,.212+i*.052,.227-i*.031,.047,.044),
                    (sign*.62,-1.89+i*.103,.214+i*.047,.232-i*.029,.046,.055),
                    (sign*x2,-1.91+i*.087,.244+i*.042,.215-i*.023,.036,.043)]
        wing(f"Front wing flap {i+1} {side}", sorted(stations), mat)
    box("Front wing endplate " + side,(sign*1.097,-1.892,.266),(.050,.457,.245),dark,.018)
    box("Front wing endplate tip " + side,(sign*1.124,-2.047,.288),(.018,.094,.158),red,.009)
    rod("Nose wing stay " + side,(sign*.112,-1.917,.198),(sign*.091,-1.86,.336),.027, carbon)
    box("Rear wing endplate " + side,(sign*.734,1.78,.799),(.056,.524,.512),red,.021)
    box("Rear wing endplate stripe " + side,(sign*.765,1.626,.902),(.013,.05,.283),white,.006)
    rod("Rear wing mounting pylon " + side,(sign*.15,1.535,.303),(sign*.226,1.83,.858),.045, dark)
wing("Rear beam wing", [(-.71,1.62,.615,.38,.09,.065),(0,1.59,.583,.41,.096,.07),(.71,1.62,.615,.38,.09,.065)], carbon)
wing("Rear wing main plane", [(-.72,1.517,.948,.42,.077,.057),(0,1.494,.908,.45,.080,.068),(.72,1.517,.948,.42,.077,.057)], red)
wing("Rear wing upper plane", [(-.72,1.73,1.002,.253,.065,.027),(0,1.71,.965,.281,.065,.032),(.72,1.73,1.002,.253,.065,.027)], dark)
box("Rear rain light housing",(0,1.892,.246),(.147,.075,.106),dark)
for i in range(5):
    box("Rain light element",((i-2)*.022,1.933,.254),(.014,.012,.046),light,.003)

def lathe(name, cross_section, mat, segments=72):
    verts = [(x, r*math.cos(i*math.tau/segments), r*math.sin(i*math.tau/segments))
             for i in range(segments) for x,r in cross_section]
    size = len(cross_section)
    faces = []
    for i in range(segments):
        a, b = i*size, ((i+1)%segments)*size
        for j in range(size):
            k = (j+1)%size
            faces.append((a+j, a+k, b+k, b+j))
    return mesh(name, verts, faces, mat, smooth=True)

for sign, side in ((-1,"L"),(1,"R")):
    for label,y,radius,depth,center in (("Front",-1.289,.354,.264,.916),("Rear",1.311,.374,.353,.921)):
        pivot = bpy.data.objects.new(f"{label} {side} wheel pivot", None)
        scene.collection.objects.link(pivot)
        pivot.parent = car
        pivot.location = (sign*center,y,radius+.003)
        parent = pivot
        h = depth/2
        lathe(f"{label} {side} slick", [(-h,.222),(-h-.006,.266),(-h+.002,.315),(-h+.015,radius-.018),
            (-h+.044,radius-.003),(-h+.083,radius),(0,radius),(h-.083,radius),(h-.044,radius-.003),
            (h-.015,radius-.018),(h-.002,.315),(h+.006,.266),(h,.222),(.078,.207),(-.078,.207)], rubber)
        for axial in (-1,1):
            edge = axial*(h+.003)
            lathe("Sidewall emboss", [(edge-.002,.297),(edge+.002,.297),(edge+.002,.301),(edge-.002,.301)], sidewall)
        face = sign*(h-.023)
        cylinder("Rim barrel", (0,0,0), .225, depth-.025, metal, "X")
        lathe("Machined rim lip", [(face-sign*.020,.199),(face+sign*.014,.199),(face+sign*.015,.220),
             (face-sign*.014,.222)], alloy, 76)
        cylinder("Brake rotor", (face-sign*.045,0,0),.180,.024,alloy,"X")
        cylinder("Recessed wheel face", (face-sign*.024,0,0),.162,.022,carbon,"X")
        for i in range(10):
            t = math.tau*i/10
            rod("Forged wheel spoke", (face+sign*.003,.057*math.cos(t+.18),.057*math.sin(t+.18)),
                (face-sign*.004,.194*math.cos(t),.194*math.sin(t)), .018, metal)
        cylinder("Center hub", (face+sign*.007,0,0),.067,.039,alloy,"X",32)
        cylinder("Center lock", (face+sign*.031,0,0),.046,.018,red,"X",16)
        cylinder("Center lock inset", (face+sign*.043,0,0),.024,.012,carbon,"X",12)
        parent = car

def lettering(name, body, location, size, mat, rotation=(0,0,0)):
    bpy.ops.object.text_add(location=location, rotation=rotation)
    obj = bpy.context.object
    obj.data.body, obj.data.size = body,size
    obj.data.align_x, obj.data.align_y = "CENTER", "CENTER"
    obj.data.extrude = .0007
    if Path("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf").exists():
        obj.data.font = bpy.data.fonts.load("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", check_existing=True)
    obj = finish(obj, name, mat)
    bpy.ops.object.convert(target="MESH")
    return obj

lettering("Nose race number", "27",(0,-1.257,.527),.185,white,(.21,0,0))
lettering("Rear endplate race number", "27",(.769,1.839,.881),.19,white,(math.pi / 2,0,math.pi / 2))
lettering("Rear wing wordmark","A N I I",(0,1.839,1.062),.177,white,(.15,0,0))
lettering("Nose wordmark","ANII",(0,-1.779,.431),.065,white,(.23,0,0))
for sign in (-1,1):
    tube("Nose livery pinstripe", [(sign*.051,-2.07,.316),(sign*.080,-1.81,.392),
        (sign*.110,-1.43,.461),(sign*.129,-1.08,.517),(sign*.143,-.79,.555)], .008, white)

def recalculate_normals():
    # Procedural surfaces can run in different winding orders. Normalize before glTF export.
    bpy.ops.object.select_all(action="DESELECT")
    objects = [obj for obj in car.children_recursive if obj.type == "MESH"]
    for obj in objects:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = objects[0]
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.mesh.normals_make_consistent(inside=False)
    bpy.ops.object.mode_set(mode="OBJECT")

recalculate_normals()
geometry = bpy.context.evaluated_depsgraph_get()
export_collection = bpy.data.collections.new("GLB batch export")
scene.collection.children.link(export_collection)

def export_group(owner, export_parent=None):
    """Batch parts with the same material while retaining independent wheel pivots."""
    group = bpy.data.objects.new(owner.name + " | export", None)
    export_collection.objects.link(group)
    group.parent = export_parent
    group.matrix_local = owner.matrix_local
    batches = {}
    for part in owner.children:
        if part.type == "EMPTY":
            export_group(part, group)
            continue
        evaluated = part.evaluated_get(geometry)
        data = bpy.data.meshes.new_from_object(evaluated)
        copy = bpy.data.objects.new(part.name + " | export", data)
        export_collection.objects.link(copy)
        copy.parent = group
        copy.matrix_local = part.matrix_local
        material_names = tuple(slot.material.name for slot in part.material_slots)
        batches.setdefault(material_names, []).append(copy)

    for names, objects in batches.items():
        if len(objects) < 2:
            continue
        bpy.ops.object.select_all(action="DESELECT")
        for obj in objects:
            obj.select_set(True)
        bpy.context.view_layer.objects.active = objects[0]
        bpy.ops.object.join()
        bpy.context.object.name = group.name + " | " + " + ".join(names)
    return group

export_car = export_group(car)
original_pivots = {obj: obj.name for obj in car.children if obj.type == "EMPTY"}
for obj, name in original_pivots.items():
    obj.name = name + " | source"
bpy.ops.object.select_all(action="DESELECT")
for obj in [export_car, *export_car.children_recursive]:
    obj.select_set(True)
    if obj.type == "EMPTY":
        obj.name = obj.name.replace(" wheel pivot | export", " wheel pivot")
bpy.context.view_layer.objects.active = export_car
triangles = 0
for obj in export_collection.objects:
    if obj.type == "MESH":
        obj.data.calc_loop_triangles()
        triangles += len(obj.data.loop_triangles)
print(f"ANII car triangles: {triangles:,}", flush=True)
bpy.ops.export_scene.gltf(filepath=str(Path(args.out).resolve()), use_selection=True,
                          export_format="GLB", export_apply=True, export_yup=True)
for obj in list(export_collection.objects):
    bpy.data.objects.remove(obj, do_unlink=True)
bpy.data.collections.remove(export_collection)
for obj, name in original_pivots.items():
    obj.name = name
for data in list(bpy.data.meshes):
    if data.users == 0:
        bpy.data.meshes.remove(data)

def point_at(obj, target):
    obj.rotation_euler = (Vector(target) - obj.location).to_track_quat("-Z", "Y").to_euler()

def area(name, loc, target, energy, color, size, shape="DISK", size_y=None):
    data = bpy.data.lights.new(name, "AREA")
    data.energy, data.color, data.shape, data.size = energy,color,shape,size
    if size_y is not None:
        data.size_y = size_y
    obj = bpy.data.objects.new(name, data)
    scene.collection.objects.link(obj)
    obj.location = loc
    point_at(obj, target)

bpy.ops.mesh.primitive_plane_add(size=200, location=(0,0,-.002))
floor = bpy.context.object
floor.name, floor.is_shadow_catcher = "Studio | shadow catcher", True
floor.data.materials.append(material("Studio ground", (.075,.084,.10),0,.71))
area("Studio | overhead softbox",(-2.0,-3.5,6),(0,0,.3),1250,(.95,.97,1),5,"RECTANGLE",3)
area("Studio | warm key",(4,-4,3),(0,0,.3),850,(1,.88,.80),4)
area("Studio | cool rim",(-3.2,3.7,3),(0,0,.3),1600,(.67,.78,1),4,"RECTANGLE",2.2)
area("Studio | strip",(3.7,2.4,5.0),(0,0,.3),980,(.84,.9,1),5,"RECTANGLE",1.2)

world = bpy.data.worlds.new("Studio | ambient")
world.use_nodes = True
world.node_tree.nodes["Background"].inputs[0].default_value = (.18,.21,.27,1)
world.node_tree.nodes["Background"].inputs[1].default_value = .42
scene.world = world

bpy.ops.object.camera_add(location=(5.65,-7.7,4.37))
camera = bpy.context.object
camera.name = "Studio | front three-quarter camera"
point_at(camera, (0,-.06,.36))
camera.data.type = "ORTHO"
camera.data.ortho_scale = 4.92
scene.camera = camera
scene.render.engine = "CYCLES"
use_denoise = _cycles.with_openimagedenoise and not args.no_denoise
scene.cycles.samples = 40 if use_denoise else 80
scene.cycles.use_denoising = use_denoise
scene.render.resolution_x, scene.render.resolution_y = 1200, 850
scene.render.resolution_percentage = 100
scene.render.film_transparent = True
scene.view_settings.view_transform = "AgX"
scene.view_settings.look = "AgX - Medium High Contrast"
scene.view_settings.exposure = -.14
bpy.context.preferences.filepaths.save_version = 0
scene.render.image_settings.color_mode = "RGBA"
scene.render.image_settings.color_depth = "8"
scene.render.image_settings.file_format = "WEBP" if Path(args.poster).suffix.lower() == ".webp" else "PNG"
scene.render.image_settings.quality = 90
scene.render.filepath = str(Path(args.poster).resolve())
bpy.ops.wm.save_as_mainfile(filepath=str(Path(args.source).resolve()), compress=True)
if not args.model_only:
    bpy.ops.render.render(write_still=True)
