"""Phoenix's LHCb geometry out of Blender, as plain triangles for scripts/bake/lhcb_cloud.py.

  blender -b --factory-startup --python scripts/bake/lhcb_export.py -- LHCb_light-draco.glb bake-work/lhcb-tris.npz

The input is HSF Phoenix's LHCb.glb (LHCb's DD4hep detector description, (c) CERN for the benefit of the LHCb
Collaboration, GPL-3.0; converted to glTF by Phoenix, Apache-2.0): Draco-compressed, which Blender's importer reads.
Every mesh object is written in world space, in LHCb's frame and in metres (the glTF import gives Blender X, Y, Z in
mm with LHCb x = X, y = Z, z = -Y), with the path of its ancestors' names, so the baker can tell the parts apart.

Output (numpy .npz): v (V, 3) float32 vertices, t (T, 3) int32 triangles, obj (T,) int32 the object of each triangle,
and paths, one string per object: its names from the root down, joined by '/'.
"""
import sys

import bpy
import numpy as np


def main():
    args = sys.argv[sys.argv.index('--') + 1:]
    glb, dst = args[0], args[1]
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=glb)
    vs, ts, obj, paths, base = [], [], [], [], 0
    for o in bpy.data.objects:
        if o.type != 'MESH' or not len(o.data.polygons):
            continue
        me = o.data
        me.calc_loop_triangles()
        co = np.empty(len(me.vertices) * 3, np.float64)
        me.vertices.foreach_get('co', co)
        co = co.reshape(-1, 3)
        M = np.array(o.matrix_world)
        w = co @ M[:3, :3].T + M[:3, 3]
        lhcb = np.stack([w[:, 0], w[:, 2], -w[:, 1]], 1) / 1000.0   # Blender mm -> LHCb metres
        tri = np.empty(len(me.loop_triangles) * 3, np.int32)
        me.loop_triangles.foreach_get('vertices', tri)
        names, a = [], o
        while a is not None:
            names.append(a.name)
            a = a.parent
        vs.append(lhcb.astype(np.float32))
        ts.append(tri.reshape(-1, 3) + base)
        obj.append(np.full(len(tri) // 3, len(paths), np.int32))
        paths.append('/'.join(reversed(names)))
        base += len(lhcb)
    np.savez_compressed(dst, v=np.concatenate(vs), t=np.concatenate(ts), obj=np.concatenate(obj), paths=np.array(paths))
    print('wrote', dst, len(paths), 'objects', base, 'vertices', sum(len(t) for t in ts), 'triangles')


main()
