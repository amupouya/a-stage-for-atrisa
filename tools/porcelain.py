"""Rebuild the porcelain stoneware profile with Blender 4.3 Python."""
import bpy
import math
from pathlib import Path
bpy.ops.wm.read_factory_settings(use_empty=True)
profile=[(.003,.007),(.066,.007),(.068,.002),(.073,.002),(.076,.015),(.085,.021),(.098,.036),(.107,.058),(.115,.101),(.117,.139),(.119,.147),(.117,.151),(.112,.152),(.109,.149),(.107,.141),(.103,.082),(.098,.06),(.088,.037),(.057,.025),(.003,.025)]
verts=[]
faces=[]
n=48
for r,z in profile:
 for k in range(n):
  a=k*math.tau/n
  q=r+.0008*math.cos(a*12)
  verts.append((q*math.cos(a),q*math.sin(a),z))
for j in range(len(profile)-1):
 for k in range(n):
  a=j*n+k
  b=j*n+(k+1)%n
  faces.append((a,b,b+n,a+n))
mesh=bpy.data.meshes.new("Fluted porcelain")
mesh.from_pydata(verts,[],faces)
mesh.update()
obj=bpy.data.objects.new("Moon cup",mesh)
bpy.context.collection.objects.link(obj)
uv=mesh.uv_layers.new()
for name,color,metallic in [('Bone china',(.89,.71,.65,1),0),('Gilt',(.82,.46,.17,1),.85)]:
 m=bpy.data.materials.new(name)
 m.diffuse_color=color
 m.metallic=metallic
 m.roughness=.21
 obj.data.materials.append(m)
for f in mesh.polygons:
 f.use_smooth=True
 f.material_index=int(f.index//n in [2,10,11,12])
 for j,l in enumerate(f.loop_indices):
  uv.data[l].uv=((f.index%n+int(j in [1,2]))/n,(f.index//n+int(j>1))/(len(profile)-1))
bpy.ops.export_scene.gltf(filepath=str(Path(__file__).resolve().parents[1]/'assets/porcelain.glb'),export_format='GLB',export_yup=True)
