"""Mark the structure of a baked point cloud: how much each point lies on an edge, a seam or a boundary (byte 15 of each
record, flag 1 in the header; format in site/front/src/objects/cloud.js). The front page draws the detector as light
from its points and gives this weight most of the light, so its edges, module seams, coil turns and frames carry the
picture and the plain faces between them stay faint.

  python scripts/bake/cloud_features.py site/front/models/lhcb-cloud       (rewrites lhcb-cloud.{0,1,...}.bin in place)

lhcb_cloud.py runs it after writing the files. Over the whole cloud (all its files joined), from each point's nearest
neighbours (K of them, so the scale follows the local spacing):
  - crease: how far the neighbours' normals turn from the point's own (an edge between two faces, a curved rim, a coil turn);
  - rim: how far the neighbours' centre lies off the point, against their mean distance (the open edge of a wall, a frame
    or a cut, where a surface ends);
  - seam: the difference between the point's albedo and its neighbours' (the baked seams: module grids, the coils'
    grooves and pancakes, the yoke's plates, mirror outlines, a shade per chamber);
  - part: the share of neighbours on another part (where two parts meet).
The weight is the largest of the four, each scaled to about 1 where it is plainly an edge, 0..255. Where more than about a
third of a wider neighbourhood (4 K points) is marked, as on a fine grid over a whole face, the weights there are scaled
down by that share: an edge is a line among plain points, not a whole face.
"""
import glob, os, struct, sys
import numpy as np
from scipy.spatial import cKDTree

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cloudfile import HEADER, STRIDE, read_cloud  # noqa: E402

K = 20
SHARE = 0.35  # the share of marked points above which the marks count as texture
FLAG_FEATURE = 1


def features(c, k=K):
    P, N, A, part = c['pos'], c['nrm'], c['albedo'], c['part'].astype(np.int32)
    tree = cKDTree(P)
    dist, idx = tree.query(P, k + 1, workers=-1)
    dist, idx = dist[:, 1:], idx[:, 1:]
    mean_d = np.maximum(dist.mean(1), 1e-6)
    # crease: 1 - |n . n_j| averaged (normals are turned to the open side, so a thin wall's two faces count as one)
    crease = 1 - np.abs(np.einsum('ij,ikj->ik', N, N[idx])).mean(1)
    # rim: the neighbours' centre off the point, against their spread (about 0.1 inside a face, 0.5 and more at an edge)
    rim = np.linalg.norm(P[idx].mean(1) - P, axis=1) / mean_d
    # seam: albedo luminance against the neighbours' mean, relative to it
    lum = A @ np.array([0.2126, 0.7152, 0.0722])
    nl = lum[idx].mean(1)
    seam = np.abs(lum - nl) / np.maximum(nl, 0.15)
    other = (part[idx] != part[:, None]).mean(1)
    w = np.maximum.reduce([
        np.clip((crease - 0.08) / 0.3, 0, 1),
        np.clip((rim - 0.4) / 0.3, 0, 1),
        np.clip((seam - 0.08) / 0.25, 0, 1),
        np.clip((other - 0.25) / 0.4, 0, 1),
    ])
    # where nearly everything is marked (a fine grid over a whole face, a part that is all frame), the marks are a
    # texture, not structure: they are scaled down against their share in a wider neighbourhood
    _, wide = tree.query(P, 4 * k, workers=-1)
    share = w[wide].mean(1)
    w = w * np.minimum(1, SHARE / np.maximum(share, 1e-3)) ** 0.8
    return w, dict(crease=crease, rim=rim, seam=seam, other=other, share=share)


def main(stem):
    paths = sorted(glob.glob(stem + '.*.bin'), key=lambda p: int(p.rsplit('.', 2)[-2]))
    c = read_cloud(paths)
    w, parts = features(c)
    byte = np.clip(np.round(w * 255), 0, 255).astype(np.uint8)
    at = 0
    for p in paths:
        raw = bytearray(open(p, 'rb').read())
        count = struct.unpack_from('<I', raw, 8)[0]
        rec = np.frombuffer(raw, np.uint8, count * STRIDE, HEADER).reshape(count, STRIDE).copy()
        rec[:, 15] = byte[at:at + count]; at += count
        flags = struct.unpack_from('<H', raw, 6)[0] | FLAG_FEATURE
        struct.pack_into('<H', raw, 6, flags)
        raw[HEADER:HEADER + count * STRIDE] = rec.tobytes()
        open(p, 'wb').write(bytes(raw))
    names = {}
    for k in np.unique(c['part']):
        m = c['part'] == k
        names[int(k)] = (int(m.sum()), round(float(w[m].mean()), 2), round(float((w[m] > 0.5).mean()), 2))
    print('feature weight by part (points, mean, share above 0.5):', names)
    print('all: mean', round(float(w.mean()), 3), 'share above 0.5', round(float((w > 0.5).mean()), 3))


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else 'site/front/models/lhcb-cloud')
