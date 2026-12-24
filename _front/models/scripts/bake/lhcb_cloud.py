"""The LHCb detector (Run 3, Upgrade I) as a point cloud of lit surfels for the front page (site/front/src/objects/cloud.js).

One command, from the repository root (Blender 4.5 LTS, node, numpy and scipy needed):

  python scripts/bake/lhcb_cloud.py --glb <path>/LHCb_light-draco.glb --blender <path>/blender

It writes site/front/models/lhcb-cloud.{0,1,...}.bin: file 0 is the far level (about 80 000 points), every further file
about 100 000 more. Files 0-2 are the phone level, all of them the desktop level. Intermediate files go in bake-work/.

On the public site these programs lie beside the cloud's notice in _front/models/, in their folders (scripts/bake/ and
site/front/src/objects/); from there, with node and the package three 0.185.1:

  python scripts/bake/lhcb_cloud.py --glb <path>/LHCb_light-draco.glb --blender <path>/blender --work work --out new/lhcb-cloud

Frame: LHCb's, in metres: the collision point at the origin, z along the beam toward the muon stations, y up.

The cut-away: the quarter x > 0, y > 0 (the viewer's side, above the beam) is left out of every part from the VELO to
the wall behind M5; the beam pipe is kept whole. Where the two cut planes (x = 0 above the beam, y = 0 on the +x side)
go through solid material, its section is drawn there as a cap with the material's colour, facing out of the cut: the
yoke's iron, the coils' heads, the ECAL and HCAL halves, the muon filters and the wall behind M5, RICH1's magnetic
shielding. A wall or a shell (the RICH vessels, the SciFi modules and frames, the VELO tank, the muon chambers) shows
its cut edge. The caps are found on a grid of 1.5 cm cells in each plane: a cell is a cap when rays from it along +z
and -z both cross the closed Phoenix solid an odd number of times (for the yoke, its blocks' own bounds); a cell inside
several (a daughter volume inside its mother) takes the innermost. The coils' sections are the quads of detector.js's
coil rings where a coil head crosses x = 0.

What is drawn, and from where
  - Most parts: LHCb's DD4hep detector description, (c) CERN for the benefit of the LHCb Collaboration, GPL-3.0, as
    converted to glTF by HSF Phoenix (LHCb.glb.zip, Apache-2.0); read out of Blender by scripts/bake/lhcb_export.py.
    Used: the beam pipe (UX85, its cones, bellows and flanges), the VELO's vacuum tank and, inside it, its two RF
    boxes and 52 modules (substrates, chips, hybrids, feet, supports), RICH1's magnetic shielding, exit wall and
    mirrors, the UT's box and its staves with their end-of-stave flex cables, the SciFi C-frames and the 128 modules'
    skins, side walls and end pieces, RICH2's gas vessel, its magnetic shields, its aluminium superstructure and, inside,
    its spherical and flat mirror segments on their support panels, the ECAL and HCAL halves with their beam-hole plugs
    and the HCAL's back plates, the 1104 muon chambers of M2-M5 (panels and frames) and the three iron filters with
    the wall behind M5.
  - The magnet: not Phoenix's (a low-poly envelope there) but the front page's own, site/front/src/objects/detector.js
    (coilRings: the two conical saddle coils; YOKE: the window-frame yoke with its poles), read with node.
  - Left out, because they would be flat slabs or cannot be made to look real here: the neutron shielding in front of
    the ECAL, the muon stations' station-wide front and rear panels, the photon detectors inside the RICHes, the SciFi
    modules' honeycomb cores and fibre mats (inside the skins), thin cables; the cavern, its floor and the yellow
    support platforms of the calorimeters and muon system (seen in photographs, absent from the geometry).
Structure added where the geometry has a box (public sources only):
  - ECAL: shashlik modules of 121.2 mm square in a grid across its face and its sides (JINST 3 (2008) S08005,
    section 6.2; the inner, middle and outer sections have 9, 4 and 1 cells a module, all in the same module size).
  - HCAL: its modules stacked as horizontal rows of 262.6 mm (the outer cell size, S08005 section 6.2), 26 a half.
  - Magnet: the coils' fifteen pancakes in five triplets (S08005 section 4.1) as four grooves along each coil, as
    photographs of the coil heads show. On the coils' cut, their section: 15 pancakes of 15 turns each (2 x 225 turns,
    same section) of hollow aluminium conductor with its 25 mm cooling channel, in the resin that coats the coil. On
    the yoke's cut, its laminated 100 mm plates (same section: plates form the top and bottom parts and the uprights),
    lying in the top and the poles, standing in the uprights. (On the yoke's outside the plates are not drawn: at this
    spacing their seams break into dotted rows.)
  - ECAL cut: its modules' walls every 121.2 mm. RICH mirrors: each segment's outline brighter, as in the photograph of
    RICH2's gas enclosure (arXiv:2605.03745, fig. 17: dark mirrors that reflect the black vessel, bright outlines).
Colours, from public photographs (the sampled colours are noted with each part below):
  - LHCb magnet, Wikimedia Commons File:Magnet1.jpg (LHCb collaboration, CC BY-SA 4.0), and the magnet after
    installation, 21 Oct 2004 (in arXiv:2605.03745, fig. 15): the yoke a dark red-brown paint, the coils a resin-coated
    aluminium of olive bronze.
  - ECAL and HCAL before installation (arXiv:2605.03745, fig. 18): both black, wrapped, in yellow steel frames.
  - Muon stations in the cavern (arXiv:2605.03745, fig. 21): copper-clad chamber panels in brass-coloured frames.
  - SciFi plane in its C-frame (arXiv:2605.03745, fig. 14): dark blue painted frames, black modules.
  - RICH2, Wikimedia Commons File:RICH-2.jpg (LHCb collaboration, CC BY-SA 4.0): a black vessel in an aluminium frame.
  - The beam pipe: beryllium (grey) up to the calorimeters, stainless steel after, with aluminium and steel bellows
    and flanges (S08005 section 3.1); seen as plain grey metal in CERN-PHOTO-201812-329-14 and -19 (cds.cern.ch).
  Where no photograph settles a colour (RICH1's shielding, the UT box, RICH2's magnetic shields and mirror supports,
  the iron filters): neutral painted grey or bare steel. Inside, the materials' own colours: silicon dark grey,
  polyimide flex amber, aluminium and sawn steel light grey, the coils' conductors bare aluminium.

How the points are made
  1. Candidates: every surface sampled at random, by area, at 4 cm; seen from 100 directions around and above (an
     orthographic depth buffer of 6 cm cells each), a candidate seen in none is hidden. The parts' surfaces are then
     sampled again, at nine points a final cell, but only near what can be seen (the cut-away quarter is gone before
     either look, and the caps are surfaces like the rest), and looked at once more from the same
     directions with 2.5 cm cells: what lies just behind a seen surface (the inner face of a wall) goes.
  2. Thinning: one point a cell of a 3D grid whose size is the part's spacing, the one nearest the cell's centre (a
     nearly regular sample, so discs of 0.86 cell close the surface without the holes of a random one). Spacing by part: more points on the coils, the yoke, RICH2, the
     calorimeters and the muon stations; half the density on faces seen only from below or from the far side (-x).
  3. Occlusion: an occupancy grid of 6 cm cells and its coarser levels; from each point 16 cones over the hemisphere
     of its normal, marched out to about 5 m, then averaged over 9 cm cells of the same face. The point's normal is
     turned to its more open side.
  4. Colour: the part's albedo, a slow 3D noise of a few percent (paint and metal are never even), the seams above, a
     shade per module or chamber.
  5. Order: each prefix of the files must be an even, stratified sample too, so the points are ranked by grid
     levels (the point nearest its cell's centre on the coarsest level comes first). cloudfile.write_cloud shuffles with a
     seeded permutation; the points are handed to it in the inverse of that permutation, so the files come out in
     this order (checked after writing).
  6. Structure: scripts/bake/cloud_features.py marks each point's edge, seam or boundary weight (byte 15), over the
     whole written cloud; the page gives that weight most of the light.
"""
import argparse
import json
import os
import re
import subprocess
import sys
import time

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)
from cloudfile import write_cloud, read_cloud  # noqa: E402

T0 = time.time()


def log(*a):
    print(f'[{time.time() - T0:6.1f}s]', *a, flush=True)


# ---------------------------------------------------------------- the parts: name, albedo (sRGB), material, density
# material: 0 matte, 1 metal, 2 painted or coated, 3 glass or plastic, 4 cable and rubber.
# density: points per area relative to the others (the eye lands on the coils, the open face, the calorimeters, the
# muon stations and RICH2).
PARTS = {
    1: ('pipe', (0.52, 0.53, 0.55), 1, 3.0),          # beryllium, grey; stainless and aluminium set by name below
    2: ('velo', (0.50, 0.51, 0.52), 1, 1.6),          # VELO vacuum tank, bare metal
    3: ('rich1', (0.36, 0.37, 0.39), 2, 1.0),         # RICH1 magnetic shielding: no photograph, neutral painted grey
    4: ('ut', (0.16, 0.16, 0.17), 2, 1.0),            # UT box: no photograph, dark
    5: ('coil', (0.33, 0.30, 0.21), 2, 3.0),          # olive bronze (Magnet1.jpg, coil faces about 105-135, 99-116, 61-76)
    6: ('yoke', (0.29, 0.175, 0.135), 2, 1.25),         # dark red-brown paint (Magnet1.jpg, yoke about 84-114, 52-64, 34-40)
    7: ('scifi-frame', (0.12, 0.19, 0.32), 2, 0.8),   # dark blue paint (SciFi plane photo, frame about 52, 85, 144)
    8: ('scifi-module', (0.15, 0.15, 0.14), 3, 0.6),  # black carbon skins (same photo, about 50, 46, 40)
    9: ('rich2-vessel', (0.10, 0.10, 0.10), 2, 1.5),  # black (RICH-2.jpg, vessel about 38, 33, 27)
    10: ('rich2-shield', (0.21, 0.21, 0.22), 2, 1.5), # magnetic shields: no photograph, dark painted grey
    11: ('rich2-frame', (0.34, 0.34, 0.35), 1, 1.2),  # aluminium superstructure (RICH-2.jpg)
    12: ('ecal', (0.085, 0.085, 0.09), 2, 2.0),       # black (ECAL photo, about 26, 26, 26)
    13: ('hcal', (0.11, 0.11, 0.12), 3, 1.6),         # black wrapping (HCAL photo, about 42, 42, 45)
    14: ('hcal-plate', (0.40, 0.40, 0.41), 1, 1.0),   # the HCAL's back plates and beam plugs, bare steel
    15: ('muon-chamber', (0.40, 0.26, 0.17), 1, 1.1), # copper-clad panels (muon photo, warm light: about 190, 95, 40)
    16: ('muon-frame', (0.36, 0.31, 0.21), 1, 1.0),   # brass-coloured frames (same photo)
    17: ('filter', (0.26, 0.26, 0.27), 1, 0.7),       # iron: no photograph, bare dark steel
    18: ('ecal-plate', (0.40, 0.40, 0.41), 1, 1.0),   # the ECAL's beam-hole steel sheets
    # inside, seen through the cut-away
    19: ('velo-silicon', (0.22, 0.23, 0.27), 3, 7.0), # VELO modules: silicon substrates and sensors; the chips darker
    20: ('velo-kapton', (0.45, 0.28, 0.09), 3, 7.0),  # their flexible hybrids and boards: amber polyimide
    21: ('velo-metal', (0.58, 0.58, 0.59), 1, 4.0),   # the RF boxes (aluminium foil), module feet, clamps, supports
    22: ('mirror', (0.09, 0.095, 0.10), 1, 1.6),      # RICH mirrors: dark where they reflect the black vessel, bright seams
    23: ('mirror-support', (0.20, 0.20, 0.21), 2, 1.0), # RICH2's mirror support panels: no photograph, dark grey
    24: ('ut-stave', (0.17, 0.18, 0.21), 3, 2.0),     # UT staves: silicon sensors on carbon-fibre staves
    25: ('ut-flex', (0.45, 0.28, 0.09), 3, 2.0),      # UT end-of-stave flex cables and boards: amber polyimide
    # the cut faces (caps) where the cut-away goes through solid material
    26: ('yoke-cut', (0.44, 0.44, 0.45), 1, 2.0),     # sawn low-carbon steel, the 100 mm plates as fine lines
    27: ('coil-cut', (0.62, 0.62, 0.63), 1, 10.0),    # the coils' section: 15 x 15 aluminium conductors with cooling holes
    28: ('ecal-cut', (0.28, 0.28, 0.29), 0, 2.0),     # the ECAL's section: lead and scintillator, modules of 121.2 mm
    29: ('hcal-cut', (0.33, 0.33, 0.34), 1, 1.6),     # the HCAL's section: iron with scintillating tiles
    30: ('iron-cut', (0.40, 0.39, 0.38), 1, 1.2),     # sawn iron: the muon filters and RICH1's magnetic shielding
}
CAP_PARTS = (26, 27, 28, 29, 30)
GRID_PARTS = (12, 13)  # parts whose albedo carries a module grid


def classify(path):
    """The part of one Phoenix object, from the names of its ancestors; None for what is left out."""
    names = path.split('/')
    leaf, p = names[-1], path
    inner = p.split('/', 4)[-1]
    # volumes of gas, vacuum or air are not surfaces anyone sees; envelopes are drawn by their contents
    for bad in ('Vacuum', 'ExtendVac', 'PipeVac', 'TankGas', 'DSPipe', 'Air', 'CellFixed', 'WakeField', 'Cable', 'Future',
                'FrontPanel', 'RearPanel', 'NeutronShielding', 'MagnetEnvelope', 'Screw', 'Nut', 'Washer'):
        if bad in inner:
            if bad == 'Air' and 'SuperStrAir' in p and 'SuperStrAir' not in leaf:
                continue
            if bad == 'Cable' and ('CFramePair' in p or 'CableBox' in leaf):
                continue
            return None
    if 'lvVP_2' in p:
        if 'pvVPMotion' in p:                 # the two halves of modules, in their RF boxes
            if leaf.startswith('RFB') or 'DetSup' in leaf:
                return 21
            if 'Substrate' in leaf or 'Chip' in leaf:
                return 19
            if any(k in leaf for k in ('HYB', 'GBTX', 'TransitionBoard')):
                return 20
            if any(k in leaf for k in ('Foot', 'Clamp', 'MidPlate', 'PipeTop', 'PipeBottom', 'CableBox')):
                return 21
            return None
        return 2 if 'VacTank' in p else (1 if 'Pipe' in p else None)
    if 'UX85' in p:
        return 1
    if 'lvRich1Master' in p:
        if 'Mirror' in p:                     # the flat mirror segments and the carbon-fibre spherical mirrors' skins
            return 22 if ('Seg' in leaf or 'InnerLayer' in leaf or 'OuterLayer' in leaf) else None
        return 3 if ('Mgs' in p or 'MagSh' in p or 'Exit' in p or 'PhDetSup' in p) else None
    if 'lvUT_3' in p:
        if 'BareStave' in leaf:
            return 24
        if 'EOS' in leaf:
            return 25
        return 4 if ('UTBox' in leaf or 'UTFrame' in leaf) else None
    if 'lvT_0' in p:
        if 'CFramePair' in p:
            return 7
        if any(k in leaf for k in ('Skin', 'SideWall', 'HoleWall', 'Endpiece', 'Endplug')):
            return 8                          # the modules' outer skins, side walls and end pieces
        return None                           # their honeycomb cores and fibre mats are inside
    if 'lvRich2Master' in p:
        if 'MSupport' in leaf:
            return 23
        if 'Mirror' in leaf:
            return 22 if 'Seg' in leaf else None
        if 'GasEnclosure' in p:
            return None
        if any(k in leaf for k in ('GasContWall', 'EntryWindowSkin', 'ExitWindowSkin', 'Tube', 'WinTubeLock')):
            return 9
        if 'MagSh' in leaf or 'PhDetGasEncl' in leaf:
            return 10
        if 'SuperStr' in p:
            return 11
        return None
    if 'lvEcal_3' in p:
        if 'OutRegion' in leaf or 'lvShield' in leaf:
            return 12
        if 'PlugSupport' in p:
            return 18
        return None  # the inner and middle sections are boxes inside the outer one
    if 'lvHcal_4' in p:
        if 'pvHcalLeftOutRegion' == leaf.split('.')[0] or 'pvHcalRightOutRegion' == leaf.split('.')[0]:
            return 13
        if 'Reinforce' in leaf or 'PlugSupport' in p:
            return 14
        return None
    if 'lvMuon_2' in p:
        if 'lvEndCap' in leaf:
            return 15
        if 'lvFrame' in leaf:
            return 16
        if 'MuFilter' in p or 'FilterBeam' in p or 'Plug' in leaf:
            return 17
        return None
    return None


def cap_of(path, part):
    """The part a cut face through this object takes (0: none): the material's own section for the solid blocks, the
    object's own part for the rest (a wall's cut edge)."""
    leaf = path.rsplit('/', 1)[-1].split('.')[0]
    if part == 1:
        return 0                              # the beam pipe stays whole
    if part == 12 or re.fullmatch(r'pvEcal(Left|Right)(Inn|Mid)Region', leaf):
        return 28
    if part == 13 or re.fullmatch(r'pvHcal(Left|Right)InnRegion', leaf):
        return 29
    if part == 17 or (part == 3 and 'Mgs' in leaf):
        return 30
    if 'lvT_0' in path and (leaf.startswith('lvFTModuleFull') or leaf.startswith('lvFTModuleHole')):
        return 8                              # a SciFi module cut through: its section, skin to skin
    return part or 0


# ---------------------------------------------------------------- inputs: Phoenix's triangles and the magnet
def phoenix(args):
    f = os.path.join(args.work, 'lhcb-tris.npz')
    if not os.path.exists(f):
        log('Blender: exporting', args.glb)
        subprocess.run([args.blender, '-b', '--factory-startup', '--python', os.path.join(HERE, 'lhcb_export.py'), '--',
                        args.glb, f], check=True, stdout=subprocess.DEVNULL)
    d = np.load(f)
    v, t, obj, paths = d['v'].astype(np.float64), d['t'], d['obj'], d['paths']
    part_of = np.array([classify(str(p)) or 0 for p in paths], np.int32)
    tp = part_of[obj]
    keep = tp > 0
    log('Phoenix:', len(paths), 'objects,', keep.sum(), 'of', len(t), 'triangles kept')
    tri = v[t[keep]]
    # per-triangle extra: the object (for per-chamber shades) and a name flag for the pipe's metals
    o = obj[keep]
    names = [str(paths[i]).rsplit('/', 1)[-1] for i in range(len(paths))]
    pipe_kind = np.zeros(len(paths), np.int32)   # 0 beryllium, 1 steel, 2 aluminium bellows; 3 a VELO chip
    for i, n in enumerate(names):
        if 'Bellow' in n or 'Flange' in n or 'Collar' in n or 'Rib' in n or 'Clip' in n or 'Att' in n or 'Lock' in n:
            pipe_kind[i] = 2 if 'Bellow' in n else 1
        if 'Chip' in n:
            pipe_kind[i] = 3
    caps = phoenix_solids(v, t, obj, paths, part_of)
    return tri, tp[keep], o, pipe_kind[o], caps


# ---------------------------------------------------------------- the cut-away and its cut faces
# The quarter x > 0, y > 0 (the viewer's side, above the beam) is left out of every part but the beam pipe. Where the two
# cut planes (x = 0 for y > 0, y = 0 for x > 0) go through a solid, the solid's section is drawn there (a cap).
CUT_G = 0.015      # the caps are found on a grid of 1.5 cm cells in each cut plane
CUT_Z0 = -2.0
PLANES = ((0, 1), (1, 0))   # (the plane's normal axis, its other transverse axis u, u > 0 in the cut quarter)


def cut_away(p, part):
    return (p[:, 0] > 1e-6) & (p[:, 1] > 1e-6) & (part != 1)


def inside_mesh(q, tri):
    """Whether points are inside a closed mesh: rays from each along +z and along -z both cross it an odd number of
    times (a mesh with a gap gives different counts, and the point counts as outside)."""
    a, b, c = tri[:, 0, :2], tri[:, 1, :2], tri[:, 2, :2]
    den = (b[:, 0] - a[:, 0]) * (c[:, 1] - a[:, 1]) - (b[:, 1] - a[:, 1]) * (c[:, 0] - a[:, 0])
    ok = np.abs(den) > 1e-12                     # faces along z are edge-on to the rays
    a, b, c, den, tz = a[ok], b[ok], c[ok], den[ok], tri[ok][:, :, 2]
    out = np.zeros(len(q), bool)
    step = max(1, 2_000_000 // max(len(a), 1))
    for s0 in range(0, len(q), step):
        p = q[s0:s0 + step, None, :]
        w1 = ((b[:, 0] - p[..., 0]) * (c[:, 1] - p[..., 1]) - (b[:, 1] - p[..., 1]) * (c[:, 0] - p[..., 0])) / den
        w2 = ((c[:, 0] - p[..., 0]) * (a[:, 1] - p[..., 1]) - (c[:, 1] - p[..., 1]) * (a[:, 0] - p[..., 0])) / den
        w3 = 1 - w1 - w2
        hit = (w1 > 0) & (w2 > 0) & (w3 > 0)
        zh = w1 * tz[:, 0] + w2 * tz[:, 1] + w3 * tz[:, 2]
        up = (hit & (zh > p[..., 2])).sum(1)
        dn = (hit & (zh < p[..., 2])).sum(1)
        out[s0:s0 + step] = (up % 2 == 1) & (dn % 2 == 1)
    return out


def phoenix_solids(v, t, obj, paths, part_of):
    """The closed Phoenix objects that one of the cut planes goes through, each with its cap part."""
    tri = v[t]
    vol = np.einsum('ij,ij->i', tri[:, 0], np.cross(tri[:, 1], tri[:, 2])) / 6
    V = np.bincount(obj, weights=vol, minlength=len(paths))
    P, O = tri.reshape(-1, 3), np.repeat(obj, 3)
    lo, hi = np.full((len(paths), 3), 1e9), np.full((len(paths), 3), -1e9)
    np.minimum.at(lo, O, P)
    np.maximum.at(hi, O, P)
    order = np.argsort(obj, kind='stable')
    starts = np.searchsorted(obj[order], np.arange(len(paths) + 1))
    out = []
    for i, p in enumerate(paths):
        p = str(p)
        cp = cap_of(p, part_of[i])
        if not cp or V[i] < 1e-5:
            continue
        for nax, uax in PLANES:
            if lo[i, nax] < -0.005 and hi[i, nax] > 0.005 and hi[i, uax] > 0:
                out.append(dict(lo=lo[i], hi=hi[i], tri=tri[order[starts[i]:starts[i + 1]]], part=cp, obj=i,
                                depth=p.count('/'), plane=nax))
    return out


def cap_cells(solids):
    """The grid cells of each cut plane inside a solid, each taken by the innermost solid there (a daughter volume
    before its mother). Returns per plane: cell rows u, columns z, part, object, kind."""
    res = {}
    for nax, uax in PLANES:
        cells = []
        for so in solids:
            if so['plane'] != nax:
                continue
            u0, u1 = max(so['lo'][uax], 0.0), so['hi'][uax]
            iu = np.arange(int(np.floor(u0 / CUT_G)), int(np.floor(u1 / CUT_G)) + 1)
            iz = np.arange(int(np.floor((so['lo'][2] - CUT_Z0) / CUT_G)), int(np.floor((so['hi'][2] - CUT_Z0) / CUT_G)) + 1)
            U, Z = [a.ravel() for a in np.meshgrid(iu, iz, indexing='ij')]
            q = np.zeros((len(U), 3))
            q[:, uax] = (U + 0.5) * CUT_G + 1.234e-5
            q[:, 2] = CUT_Z0 + (Z + 0.5) * CUT_G + 2.345e-5
            q[:, nax] = -1e-4                    # just inside what is kept
            m = so['inside'](q) if 'inside' in so else inside_mesh(q, so['tri'])
            k = np.nonzero(m)[0]
            if len(k):
                cells.append(np.stack([U[k], Z[k], np.full(len(k), so['part']), np.full(len(k), so['obj']),
                                       np.full(len(k), so['depth']), np.full(len(k), so.get('kind', 0))], 1))
        if not cells:
            res[nax] = np.zeros((0, 5), np.int64)
            continue
        c = np.concatenate(cells).astype(np.int64)
        key = c[:, 0] * 10_000_000 + c[:, 1]
        o = np.lexsort((-c[:, 4], key))
        first = np.r_[True, key[o][1:] != key[o][:-1]]
        res[nax] = c[o[first]][:, [0, 1, 2, 3, 5]]
    return res


def cap_triangles(cells):
    """Rectangles over runs of cells along z of one solid, two triangles each, facing out of the cut."""
    T, part, obj, kind = [], [], [], []
    for nax, uax in PLANES:
        c = cells[nax]
        if not len(c):
            continue
        c = c[np.lexsort((c[:, 1], c[:, 0]))]
        new = np.r_[True, (c[1:, 0] != c[:-1, 0]) | (c[1:, 1] != c[:-1, 1] + 1) | (c[1:, 2] != c[:-1, 2]) |
                    (c[1:, 3] != c[:-1, 3]) | (c[1:, 4] != c[:-1, 4])]
        s0 = np.nonzero(new)[0]
        s1 = np.r_[s0[1:], len(c)] - 1
        u0, u1 = c[s0, 0] * CUT_G, (c[s0, 0] + 1) * CUT_G
        z0, z1 = CUT_Z0 + c[s0, 1] * CUT_G, CUT_Z0 + (c[s1, 1] + 1) * CUT_G

        def pt(u, z):
            q = np.zeros((len(u), 3))
            q[:, uax], q[:, 2] = u, z
            return q
        A, B, C, D = pt(u0, z0), pt(u1, z0), pt(u1, z1), pt(u0, z1)
        tr = np.concatenate([np.stack([A, B, C], 1), np.stack([A, C, D], 1)])
        nz = np.cross(tr[:, 1] - tr[:, 0], tr[:, 2] - tr[:, 0])[:, nax]
        tr[nz < 0] = tr[nz < 0][:, ::-1]           # the normal toward the cut quarter (+x or +y)
        T.append(tr)
        for a, src in ((part, 2), (obj, 3), (kind, 4)):
            a.append(np.tile(c[s0, src], 2))
    return np.concatenate(T), np.concatenate(part), np.concatenate(obj), np.concatenate(kind)


def eroded_cells(cells):
    """Per plane, the keys of cap cells whose eight neighbours are caps too: surfaces just behind them are inside."""
    out = {}
    for nax, _ in PLANES:
        c = cells[nax]
        key = c[:, 0] * 10_000_000 + c[:, 1]
        ok = np.ones(len(c), bool)
        for du in (-1, 0, 1):
            for dz in (-1, 0, 1):
                if du or dz:
                    ok &= np.isin(key + du * 10_000_000 + dz, key)
        out[nax] = np.sort(key[ok])
    return out


def behind_cap(p, eroded):
    """Points within 2.5 cm behind the inner part of a cap."""
    bad = np.zeros(len(p), bool)
    for nax, uax in PLANES:
        m = (p[:, nax] > -0.025) & (p[:, nax] <= 1e-6) & (p[:, uax] > 0)
        k = np.floor(p[m, uax] / CUT_G).astype(np.int64) * 10_000_000 + np.floor((p[m, 2] - CUT_Z0) / CUT_G).astype(np.int64)
        e = eroded[nax]
        j = np.clip(np.searchsorted(e, k), 0, max(len(e) - 1, 0))
        bad[np.nonzero(m)[0]] = (e[j] == k) if len(e) else False
    return bad


def yoke_solids(YOKE):
    """The yoke's blocks as solids for the caps: the uprights' plates stand (kind 1), the top and poles' lie (kind 2)."""
    out = []
    for i, p in enumerate(YOKE):
        def inside(q, p=p):
            f = (q[:, 2] - p['z0']) / (p['z1'] - p['z0'])
            lim = [p['a'][k] + (p['b'][k] - p['a'][k]) * f for k in range(4)]
            return ((q[:, 2] > p['z0']) & (q[:, 2] < p['z1']) & (q[:, 0] > lim[0]) & (q[:, 0] < lim[1]) &
                    (q[:, 1] > lim[2]) & (q[:, 1] < lim[3]))
        lo = np.array([min(p['a'][0], p['b'][0]), min(p['a'][2], p['b'][2]), p['z0']])
        hi = np.array([max(p['a'][1], p['b'][1]), max(p['a'][3], p['b'][3]), p['z1']])
        for nax, uax in PLANES:
            if lo[nax] < -0.005 and hi[nax] > 0.005 and hi[uax] > 0:
                out.append(dict(lo=lo, hi=hi, inside=inside, part=26, obj=-2, depth=0, plane=nax,
                                kind=1 if p['name'].startswith('side') else 2))
    return out


def coil_caps(rings, K=24):
    """Where the upper coil's heads cross x = 0: its section, a quad between the rings there, as K x K quads that
    carry their place across the section (n, b in -1..1)."""
    R = np.array(rings)
    x = R[:, :, 0].mean(1)
    sign = np.array([(1, 1), (-1, 1), (-1, -1), (1, -1)], float)
    T, UV = [], []
    for i in range(len(R)):
        j = (i + 1) % len(R)
        if (x[i] <= 0) == (x[j] <= 0):
            continue
        tt = R[i, :, 0] / np.where(R[i, :, 0] == R[j, :, 0], 1, R[i, :, 0] - R[j, :, 0])
        C = R[i] + tt[:, None] * (R[j] - R[i])
        C[:, 0] = 0.0
        if C[:, 1].mean() <= 0:
            continue
        s = np.linspace(-1, 1, K + 1)
        S, B = np.meshgrid(s, s, indexing='ij')
        w = (1 + S[..., None] * sign[:, 0]) * (1 + B[..., None] * sign[:, 1]) / 4
        G = w @ C                                  # (K+1, K+1, 3)
        uv = np.stack([S, B], -1)
        for (a0, a1), (b0, b1), (c0, c1) in (((0, 0), (1, 0), (1, 1)), ((0, 0), (1, 1), (0, 1))):
            sl = lambda d0, d1: (slice(d0, K + d0), slice(d1, K + d1))
            T.append(np.stack([G[sl(a0, a1)], G[sl(b0, b1)], G[sl(c0, c1)]], 2).reshape(-1, 3, 3))
            UV.append(np.stack([uv[sl(a0, a1)], uv[sl(b0, b1)], uv[sl(c0, c1)]], 2).reshape(-1, 3, 2))
    T, UV = np.concatenate(T), np.concatenate(UV)
    flip = np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0])[:, 0] < 0
    T[flip], UV[flip] = T[flip][:, ::-1], UV[flip][:, ::-1]
    return T, UV


MAGNET_JS = r"""
import { coilRings, YOKE } from %s
const out = { rings: [1, -1].map((sy) => coilRings(sy, 0.03).map((r) => r.corners.map((c) => c.toArray()))), yoke: YOKE }
process.stdout.write(JSON.stringify(out))
"""


def magnet(args):
    """The coils as quads between the rings of detector.js's coilRings (as its saddle() joins them), each vertex with
    its place across the coil's section (n, b in -1..1); the yoke's blocks as six faces each."""
    f = os.path.join(args.work, 'magnet.json')
    if not os.path.exists(f):
        js = MAGNET_JS % json.dumps(os.path.join(ROOT, 'site/front/src/objects/detector.js'))
        r = subprocess.run(['node', '--input-type=module', '-e', js], check=True, capture_output=True, cwd=ROOT)
        open(f, 'wb').write(r.stdout)
    m = json.load(open(f))
    tris, uv = [], []
    sign = [(1, 1), (-1, 1), (-1, -1), (1, -1)]   # detector.js: the corners' places (n, b)
    for rings in m['rings']:
        R = np.array(rings)                        # (rings, 4 corners, 3)
        n = len(R)
        for k in range(4):
            a, b = R[:, k], R[:, (k + 1) % 4]
            a2, b2 = np.roll(a, -1, 0), np.roll(b, -1, 0)
            ua, ub = sign[k], sign[(k + 1) % 4]
            tris += [np.stack([a, a2, b], 1), np.stack([b, a2, b2], 1)]
            uv += [np.array([ua, ua, ub])[None].repeat(n, 0), np.array([ub, ua, ub])[None].repeat(n, 0)]
    coil = np.concatenate(tris).astype(np.float64)
    coil_uv = np.concatenate(uv).astype(np.float64)
    ytris, ykind = [], []
    for p in m['yoke']:
        x0, x1, y0, y1 = p['a']
        X0, X1, Y0, Y1 = p['b']
        z0, z1 = p['z0'], p['z1']
        c = np.array([[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], [X0, Y0, z1], [X1, Y0, z1], [X1, Y1, z1], [X0, Y1, z1]])
        for q in ([0, 1, 2, 3], [7, 6, 5, 4], [0, 4, 5, 1], [1, 5, 6, 2], [2, 6, 7, 3], [3, 7, 4, 0]):
            ytris += [c[[q[0], q[1], q[2]]], c[[q[0], q[2], q[3]]]]
            ykind += [p['name'][:-1]] * 2
    kind = np.array([{'side': 1, 'top': 2, 'pole': 3}[k] for k in ykind])
    log('magnet:', len(coil), 'coil triangles,', len(ytris), 'yoke triangles')
    return coil, coil_uv, np.array(ytris), kind


# ---------------------------------------------------------------- sampling
def sample(tri, spacing, rng, attrs=()):
    """Random points on triangles, area-weighted, about one per spacing^2 (spacing per triangle or one number).
    Returns positions, face normals, the triangle of each point, and the attributes interpolated (each (T, 3, k))."""
    e1, e2 = tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0]
    cr = np.cross(e1, e2)
    area = np.linalg.norm(cr, axis=1) / 2
    nrm = cr / np.maximum(2 * area, 1e-12)[:, None]
    want = area / np.asarray(spacing) ** 2
    k = np.floor(want + rng.random(len(tri))).astype(np.int64)
    idx = np.repeat(np.arange(len(tri)), k)
    u, w = rng.random(len(idx)), rng.random(len(idx))
    flip = u + w > 1
    u[flip], w[flip] = 1 - u[flip], 1 - w[flip]
    pos = tri[idx, 0] + e1[idx] * u[:, None] + e2[idx] * w[:, None]
    out = [pos, nrm[idx], idx]
    for a in attrs:
        out.append(a[idx, 0] * (1 - u - w)[:, None] + a[idx, 1] * u[:, None] + a[idx, 2] * w[:, None])
    return out


def fib_dirs(n):
    i = np.arange(n) + 0.5
    phi = np.arccos(1 - 2 * i / n)
    th = np.pi * (1 + 5 ** 0.5) * i
    return np.stack([np.cos(th) * np.sin(phi), np.cos(phi), np.sin(th) * np.sin(phi)], 1)   # y is the polar axis


def visibility(pos, dirs, pref, pix=0.06, tol=0.08, nrm=None):
    """For each direction (toward the viewer), which points an orthographic camera sees: a depth buffer of pix cells,
    its holes closed with a 3x3 minimum, and a point seen when it is within tol of the nearest depth there. Returns
    whether each point is seen from any direction, and from any of the preferred ones."""
    any_, near = np.zeros(len(pos), bool), np.zeros(len(pos), bool)
    for j, d in enumerate(dirs):
        a = np.cross(d, [0.0, 1.0, 0.0] if abs(d[1]) < 0.9 else [1.0, 0.0, 0.0])
        a /= np.linalg.norm(a)
        b = np.cross(d, a)
        u, v, depth = pos @ a, pos @ b, -(pos @ d)      # depth grows away from the viewer
        iu = np.floor((u - u.min()) / pix).astype(np.int64) + 1
        iv = np.floor((v - v.min()) / pix).astype(np.int64) + 1
        W, H = iu.max() + 2, iv.max() + 2
        zb = np.full(W * H, np.inf)
        np.minimum.at(zb, iv * W + iu, depth)
        zb = zb.reshape(H, W)
        z3 = zb.copy()
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                z3[1:-1, 1:-1] = np.minimum(z3[1:-1, 1:-1], zb[1 + dy:H - 1 + dy, 1 + dx:W - 1 + dx])
        if nrm is None:
            ok = depth <= z3[iv, iu] + tol
        else:   # the fine pass: only empty cells take their neighbours' depth; the tolerance grows with the slope
            zf = np.where(np.isinf(zb), z3, zb)
            c = np.abs(nrm @ d)
            t = tol + 0.7 * pix * np.sqrt(np.maximum(1 - c * c, 0)) / np.maximum(c, 0.15)
            ok = (depth <= zf[iv, iu] + t) & (c > 0.12)
        any_ |= ok
        if pref[j]:
            near |= ok
    return any_, near


def thin(pos, cell, key, rng):
    """One point a cell of a 3D grid (cell size per point), the cells told apart by key (part and group): the point
    nearest the cell's centre, so the points come out nearly on a grid and discs a little wider than half a cell close
    the surface. Returns the indices kept."""
    off = rng.random(3)
    q = pos / cell[:, None] + off
    c = np.floor(q).astype(np.int64)
    h = (c[:, 0] * 73856093) ^ (c[:, 1] * 19349663) ^ (c[:, 2] * 83492791) ^ (key.astype(np.int64) * 2654435761)
    r = ((q - c - 0.5) ** 2).sum(1)
    order = np.lexsort((r, h))
    first = np.ones(len(order), bool)
    first[1:] = h[order][1:] != h[order][:-1]
    return order[first]


# ---------------------------------------------------------------- ambient occlusion: cones in an occupancy pyramid
class Occupancy:
    def __init__(self, pts, cell=0.06, lo=(-7.0, -6.5, -1.5), hi=(7.0, 6.5, 21.0)):
        self.lo, self.cell = np.array(lo), cell
        shape = np.ceil((np.array(hi) - self.lo) / cell).astype(int)
        shape = (shape + 31) // 32 * 32
        g = np.zeros(shape, np.float32)
        i = np.floor((pts - self.lo) / cell).astype(int)
        ok = np.all((i >= 0) & (i < shape), 1)
        g[i[ok, 0], i[ok, 1], i[ok, 2]] = 1
        self.levels = [g]
        for _ in range(5):
            a = self.levels[-1]
            s = np.array(a.shape) // 2
            self.levels.append(a.reshape(s[0], 2, s[1], 2, s[2], 2).mean((1, 3, 5)))

    def at(self, p, L):
        g = self.levels[L]
        i = np.floor((p - self.lo) / (self.cell * 2 ** L)).astype(int)
        ok = np.all((i >= 0) & (i < g.shape), -1)
        i = np.clip(i, 0, np.array(g.shape) - 1)
        return np.where(ok, g[i[..., 0], i[..., 1], i[..., 2]], 0.0)


def cone_dirs(n=16):
    """Directions over the hemisphere around +z, spread evenly in cosine-weighted measure."""
    i = np.arange(n) + 0.5
    r = np.sqrt(i / n)
    th = np.pi * (1 + 5 ** 0.5) * i
    return np.stack([r * np.cos(th), r * np.sin(th), np.sqrt(1 - r * r)], 1)


def ambient(occ, pos, nrm, rng, chunk=40000):
    """How much of its hemisphere each point sees (1 open, 0 shut in), and the same for the other side."""
    D = cone_dirs(16)
    steps = 0.06 * 1.55 ** np.arange(11)          # out to about 5 m
    out = np.zeros((len(pos), 2))
    for s0 in range(0, len(pos), chunk):
        p, n = pos[s0:s0 + chunk], nrm[s0:s0 + chunk]
        a = np.cross(n, np.where(np.abs(n[:, 1:2]) < 0.9, [[0.0, 1.0, 0.0]], [[1.0, 0.0, 0.0]]))
        a /= np.linalg.norm(a, axis=1, keepdims=True)
        b = np.cross(n, a)
        ang = rng.random(len(p)) * 2 * np.pi                       # each point's own turn of the cone set
        ca, sa = np.cos(ang)[:, None], np.sin(ang)[:, None]
        a, b = a * ca + b * sa, b * ca - a * sa
        for side, sg in ((0, 1.0), (1, -1.0)):
            nn = n * sg
            d = D[None, :, 0:1] * a[:, None] + D[None, :, 1:2] * (b[:, None] * sg) + D[None, :, 2:3] * nn[:, None]
            T = np.ones(d.shape[:2])
            for t in steps:
                radius = max(0.03, t * 0.42)                          # the cone's half width there
                L = int(np.clip(np.floor(np.log2(radius / 0.03)), 0, 5))
                q = p[:, None] + nn[:, None] * (0.6 * 0.06 * 2 ** L) + d * t
                o = occ.at(q, L)
                T *= 1 - np.clip(o * 1.35, 0, 1)
            out[s0:s0 + chunk, side] = T.mean(1)
    return out


# ---------------------------------------------------------------- colour
def noise3(p, scale, seed):
    """Smooth value noise in 0..1, features about `scale` metres."""
    q = p / scale + seed * 17.13
    i = np.floor(q).astype(np.int64)
    f = q - i
    f = f * f * (3 - 2 * f)

    def h(dx, dy, dz):
        x = (i[:, 0] + dx) * 374761393 + (i[:, 1] + dy) * 668265263 + (i[:, 2] + dz) * 2147483647 + seed * 1442695041
        x = (x ^ (x >> 13)) * 1274126177
        return ((x ^ (x >> 16)) & 0xFFFF) / 65535.0
    r = 0
    for dx in (0, 1):
        for dy in (0, 1):
            for dz in (0, 1):
                w = (f[:, 0] if dx else 1 - f[:, 0]) * (f[:, 1] if dy else 1 - f[:, 1]) * (f[:, 2] if dz else 1 - f[:, 2])
                r = r + w * h(dx, dy, dz)
    return r


def hash01(k, seed=0):
    x = (np.asarray(k, np.int64) * 2654435761 + seed * 40503) & 0xFFFFFFFF
    x = ((x ^ (x >> 15)) * 2246822519) & 0xFFFFFFFF
    return ((x ^ (x >> 13)) & 0xFFFF) / 65535.0


def seam(coord, period, width):
    """1 on a seam line (every period, from 0), 0 elsewhere; width in metres."""
    f = np.abs(((coord / period) + 0.5) % 1 - 0.5) * period
    return np.clip(1 - (f - width / 2) / (width * 0.5 + 1e-9), 0, 1)


def colour(part, pos, nrm, s, obj, pkind, cuv, ykind):
    alb = np.array([PARTS[k][1] for k in range(max(PARTS) + 1) if k in PARTS])
    base = np.zeros((len(pos), 3))
    mat = np.zeros(len(pos), np.uint8)
    for k, (_, a, m, _) in PARTS.items():
        base[part == k] = a
        mat[part == k] = m
    del alb
    # paint and metal are never even: slow noise of a few percent, and a finer one
    shade = 1 + 0.07 * (noise3(pos, 1.3, 1) - 0.5) + 0.04 * (noise3(pos, 0.25, 2) - 0.5)
    w = np.maximum(s * 0.55, 0.006)           # a seam is about one disc wide
    ax, ay, az = np.abs(nrm[:, 0]), np.abs(nrm[:, 1]), np.abs(nrm[:, 2])
    x, y, z = pos[:, 0], pos[:, 1], pos[:, 2]
    # the beam pipe: steel downstream of the calorimeters' front and on flanges, aluminium bellows
    m = part == 1
    steel = m & ((z > 12.0) | (pkind == 1))
    base[steel] = (0.60, 0.60, 0.61)
    base[m & (pkind == 2)] = (0.70, 0.70, 0.71)
    # ECAL: 121.2 mm modules; on the face a grid, on the sides and top the rows; a shade per module
    m = part == 12
    M = 0.1212
    face = m & (az > 0.7)
    sx, sy = seam(x, M, w), seam(y, M, w)
    g = np.where(face, np.maximum(sx, sy), np.where(ax > 0.7, sy, np.where(ay > 0.7, sx, 0)))
    mod = hash01(np.floor(x / M).astype(np.int64) * 977 + np.floor(y / M).astype(np.int64), 3)
    shade[m] *= (1 + 0.12 * (mod[m] - 0.5)) * (1 + 1.2 * g[m])   # black wrapping: the gaps catch light at the edges
    # HCAL: rows of 262.6 mm modules on the face, the back and the sides
    m = part == 13
    H = 0.2626
    g = np.where(ay < 0.7, seam(y, H, w), 0)
    row = hash01(np.floor(y / H).astype(np.int64) + 1000 * (x > 0), 5)
    shade[m] *= (1 + 0.12 * (row[m] - 0.5)) * (1 + 1.1 * g[m])
    # the iron filters: mill scale and rust, unevenly
    m = part == 17
    shade[m] *= 1 + 0.16 * (noise3(pos[m], 0.9, 6) - 0.5)
    base[m] = base[m] * (1 + 0.06 * (noise3(pos[m], 1.7, 8)[:, None] - 0.5) * np.array([1.0, 0.0, -1.0]))
    # muon chambers: each a shade of its own (copper tarnishes unevenly)
    for k, amp in ((15, 0.16), (16, 0.10)):
        m = part == k
        shade[m] *= 1 + amp * (hash01(obj[m], 7) - 0.5)
    # magnet coils: five triplets of three pancakes stacked across the coil's height, seen as grooves along it on its
    # inner and outer faces; on its top and bottom, faint lines of the conductor's turns
    m = part == 5
    u_n, u_b = cuv[:, 0], cuv[:, 1]
    on_side = np.abs(u_n) > 0.98
    kk = (u_b + 1) / 2 * 15
    fr = np.abs((kk + 0.5) % 1 - 0.5)
    trip = (np.abs(((kk / 3) + 0.5) % 1 - 0.5) * 3)
    hb = 0.73                                       # about the coil's half height: grooves in metres
    groove = np.where(on_side, np.clip(1 - trip * 2 * hb / 15 / (w * 1.6), 0, 1) * 0.42, 0)
    del fr
    shade[m] *= 1 - groove[m]
    # yoke: 100 mm plates, upright in the uprights (seams of constant x), flat in the top and bottom (constant y)
    m = part == 6
    shade[m] *= 1 + 0.10 * (noise3(pos[m], 0.6, 4) - 0.5)
    # --- what the cut-away shows inside
    # VELO: the chips darker than the silicon they sit on; each module a shade of its own
    m = (part == 19) & (pkind == 3)
    shade[m] *= 0.5
    for k, amp in ((19, 0.10), (20, 0.14), (24, 0.12), (25, 0.14)):
        m = part == k
        shade[m] *= 1 + amp * (hash01(obj[m], 11) - 0.5)
    # mirrors: each segment a little different; where two segments meet, the bevelled edges catch the light (RICH2
    # photograph of its gas enclosure: dark mirrors, bright outlines)
    m = np.nonzero(part == 22)[0]
    if len(m):
        shade[m] *= 1 + 0.16 * (hash01(obj[m], 12) - 0.5)
        from scipy.spatial import ConvexHull
        for o in np.unique(obj[m]):
            idx = m[obj[m] == o]
            if len(idx) < 8:
                continue
            q = pos[idx] - pos[idx].mean(0)
            ax = np.linalg.svd(q, full_matrices=False)[2][:2]      # the segment's own plane
            uv = q @ ax.T
            eq = ConvexHull(uv).equations                             # a u + b v + c <= 0 inside, (a, b) a unit normal
            dist = -(uv @ eq[:, :2].T + eq[:, 2]).max(1)              # to the nearest edge of the outline
            shade[idx[dist < 0.6 * s[idx]]] *= 3.5
    # the yoke's cut: its laminated 100 mm plates as fine dark lines (S08005 section 4.1: plates form the top and
    # bottom parts and the uprights; here the uprights' stand, the top's lie)
    m = part == 26
    line = np.where(ykind[m] == 1, seam(x[m], 0.10, s[m] * 1.1), seam(y[m], 0.10, s[m] * 1.1))   # about one disc wide
    shade[m] *= (1 - 0.18 * line) * (1 + 0.08 * (noise3(pos[m], 0.4, 13) - 0.5))
    # the coil's section: fifteen pancakes in five triplets (across b), fifteen turns each (across n) of hollow
    # aluminium conductor with a 25 mm cooling channel (S08005 section 4.1; 2 x 225 turns), insulated with the resin
    # that coats the coil (its olive-bronze colour)
    m = np.nonzero(part == 27)[0]
    if len(m):
        a_n, a_b = (cuv[m, 0] + 1) / 2 * 15, (cuv[m, 1] + 1) / 2 * 15
        fn, fb = a_n - np.floor(a_n), a_b - np.floor(a_b)
        tb = np.floor(a_b) % 3                   # the gaps between triplets are wider
        gap_b = np.where(((tb == 0) & (fb < 0.5)) | ((tb == 2) & (fb > 0.5)), 0.16, 0.08)
        ins = (fn < 0.08) | (fn > 0.92) | (fb < gap_b) | (fb > 1 - gap_b)
        hole = (fn - 0.5) ** 2 + (fb - 0.5) ** 2 < (0.0125 / 0.065) ** 2
        base[m[ins]] = PARTS[5][1]
        mat[m[ins]] = 2
        base[m[hole]] = (0.04, 0.04, 0.04)
    # the ECAL's cut: module walls every 121.2 mm, a shade per module
    m = part == 28
    shade[m] *= (1 - 0.55 * seam(x[m], 0.1212, w[m])) * (1 + 0.10 * (hash01(np.floor(x[m] / 0.1212).astype(np.int64), 14) - 0.5))
    # the HCAL's and the iron's cuts: sawn iron, unevenly
    for k, sd in ((29, 15), (30, 16)):
        m = part == k
        shade[m] *= (1 + 0.06 * (noise3(pos[m], 0.6, sd) - 0.5)) * (1 + 0.10 * (noise3(pos[m], 0.07, sd + 1) - 0.5))
    return np.clip(base * shade[:, None], 0, 1), mat


# ---------------------------------------------------------------- the bake
def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('--glb', required=True, help="Phoenix's LHCb_light-draco.glb (see NOTICE-lhcb-cloud.txt)")
    ap.add_argument('--blender', default='blender', help='Blender 4.5 LTS')
    ap.add_argument('--work', default=os.path.join(ROOT, 'bake-work'))
    ap.add_argument('--out', default=os.path.join(ROOT, 'site/front/models/lhcb-cloud'))
    ap.add_argument('--points', type=int, default=1_150_000, help='the whole cloud')
    ap.add_argument('--far', type=int, default=80_000, help='points in file 0')
    ap.add_argument('--step', type=int, default=100_000, help='points in each further file')
    args = ap.parse_args()
    args.out = os.path.abspath(args.out)  # (a bare name works too: its folder is the current one)
    os.makedirs(args.work, exist_ok=True)
    os.makedirs(os.path.dirname(args.out), exist_ok=True)
    rng = np.random.default_rng(20261224)

    ptri, ppart, pobj, ppk, psolids = phoenix(args)
    coil, coil_uv, ytri, ykind = magnet(args)
    M = json.load(open(os.path.join(args.work, 'magnet.json')))
    YOKE = M['yoke']
    # the cut faces: the Phoenix solids' and the yoke's on the grid, the coil heads' as their sections
    cells = cap_cells(psolids + yoke_solids(YOKE))
    eroded = eroded_cells(cells)
    ctri, cpart_, cobj, ckind = cap_triangles(cells)
    htri, huv = coil_caps(M['rings'][0])
    log('caps:', {PARTS[k][0]: round(float(np.linalg.norm(np.cross(ctri[cpart_ == k, 1] - ctri[cpart_ == k, 0],
                  ctri[cpart_ == k, 2] - ctri[cpart_ == k, 0]), axis=1).sum() / 2), 2) for k in np.unique(cpart_)},
        'coil section', round(float(np.linalg.norm(np.cross(htri[:, 1] - htri[:, 0], htri[:, 2] - htri[:, 0]), axis=1).sum() / 2), 2), 'm2')
    tri = np.concatenate([ptri, coil, ytri, ctri, htri])
    n0, n1, n2, n3 = len(ptri), len(ptri) + len(coil), len(ptri) + len(coil) + len(ytri), len(tri) - len(htri)
    tpart = np.concatenate([ppart, np.full(len(coil), 5), np.full(len(ytri), 6), cpart_, np.full(len(htri), 27)])
    tobj = np.concatenate([pobj, np.full(len(coil), -1), np.full(len(ytri), -2), cobj, np.full(len(htri), -1)])
    tpk = np.concatenate([ppk, np.zeros(len(tri) - n0, np.int32)])
    tcap = np.zeros(len(tri), bool)
    tcap[n2:] = True
    tuv = np.zeros((len(tri), 3, 2))
    tuv[n0:n1] = coil_uv
    tuv[n3:] = huv
    tyk = np.zeros((len(tri), 3, 1))
    tyk[n1:n2] = ykind[:, None, None]
    tyk[n2:n3] = ckind[:, None, None]
    dens = np.array([PARTS.get(k, ('', 0, 0, 1.0))[3] for k in range(max(PARTS) + 1)])

    # 1. candidates at 4 cm (also the occupancy for the occlusion), and what can be seen
    cpos, cnrm, cidx = sample(tri, 0.04, rng)
    k = ~cut_away(cpos, tpart[cidx])                     # the cut-away quarter is gone before anything is looked at
    cpos, cnrm, cidx = cpos[k], cnrm[k], cidx[k]
    log('candidates:', len(cpos))
    dirs = fib_dirs(160)
    dirs = dirs[dirs[:, 1] > -0.25]                       # nobody looks from under the floor
    # the viewer's side: +x, above and upstream; the far side (-x) and the underside count half
    pref = (dirs[:, 0] > -0.2) & (dirs[:, 1] > -0.1)
    vis_any, vis_pref = visibility(cpos, dirs, pref)
    log('seen:', vis_any.mean().round(3), 'from the near side:', vis_pref.mean().round(3))
    # visible voxels (8 cm), each with its weight: 1 seen from the near side, 0.5 seen only from elsewhere
    V = 0.08

    def vkey(p):
        i = np.floor(p / V).astype(np.int64)
        return (i[:, 0] + 4096) * 1_000_000_000 + (i[:, 1] + 4096) * 100_000 + (i[:, 2] + 4096)
    vw = {}
    for kk, wgt in zip(vkey(cpos[vis_any]), np.where(vis_pref[vis_any], 1.0, 0.5)):
        if vw.get(kk, 0) < wgt:
            vw[kk] = wgt
    # one voxel of grace around each: the dense points of a seen surface land in a neighbour now and then
    grown = dict(vw)
    for kk, wgt in vw.items():
        for d in (1, -1, 100_000, -100_000, 1_000_000_000, -1_000_000_000):
            if grown.get(kk + d, 0) < wgt:
                grown[kk + d] = wgt
    ks = np.fromiter(grown.keys(), np.int64)
    ws = np.fromiter(grown.values(), np.float64)
    o = np.argsort(ks)
    ks, ws = ks[o], ws[o]

    def weight(p):
        k = vkey(p)
        j = np.clip(np.searchsorted(ks, k), 0, len(ks) - 1)
        return np.where(ks[j] == k, ws[j], 0.0)
    occ = Occupancy(cpos)
    log('occupancy grid', occ.levels[0].shape)
    # the seen area of each part, weighted: how fine each part can be for the budget
    a_cand = 0.04 ** 2
    wc = weight(cpos)
    seen_area = np.bincount(tpart[cidx], weights=wc * dens[tpart[cidx]] * a_cand, minlength=len(dens))
    # spacing: points = sum(area_seen * dens / S^2) * fill, where a grid of cell c keeps about 1 point a c^2
    fill = 1.15                                          # oblique surfaces give a little more than one a cell
    S = np.sqrt(seen_area.sum() * fill / args.points)
    log('seen area (weighted)', round(seen_area.sum(), 1), 'm2; base spacing', round(S, 4), 'm')
    del cpos, cnrm, cidx

    # 2. dense points near what is seen, then one a cell
    cell_t = S / np.sqrt(dens[tpart])
    P, N, I, UV, YK, W = [], [], [], [], [], []
    e = np.linalg.norm(np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0]), axis=1) / 2 / (cell_t / 3.0) ** 2
    bounds = np.searchsorted(np.cumsum(e), np.arange(4e6, e.sum(), 4e6))   # about 4 million points a chunk
    for s0, s1 in zip(np.r_[0, bounds], np.r_[bounds, len(tri)]):
        if s1 <= s0:
            continue
        sl = slice(s0, s1)
        p, n, i, uv, yk = sample(tri[sl], cell_t[sl] / 3.0, rng, (tuv[sl], tyk[sl]))
        w = weight(p)
        k = (w > 0) & ~cut_away(p, tpart[s0:s1][i])
        P.append(p[k]); N.append(n[k]); I.append(i[k] + s0); UV.append(uv[k]); YK.append(yk[k]); W.append(w[k])
    P, N, I, UV, YK, W = map(np.concatenate, (P, N, I, UV, YK, W))
    log('dense points near the seen:', len(P))
    # the yoke's blocks touch: their faces against each other are inside the iron
    m = tpart[I] == 6
    e = 0.002   # a hair outside each block, so the faces they share are inside both, edges included
    inside = lambda q: np.any([np.all([q[:, 2] > p['z0'] - e, q[:, 2] < p['z1'] + e,
                                       q[:, 0] > lerp(p, q, 0) - e, q[:, 0] < lerp(p, q, 1) + e,
                                       q[:, 1] > lerp(p, q, 2) - e, q[:, 1] < lerp(p, q, 3) + e], 0) for p in YOKE], 0)
    lerp = lambda p, q, k: p['a'][k] + (p['b'][k] - p['a'][k]) * (q[:, 2] - p['z0']) / (p['z1'] - p['z0'])
    bad = np.zeros(len(P), bool)
    bad[m] = inside(P[m] + 0.02 * N[m]) & inside(P[m] - 0.02 * N[m])
    # surfaces just behind a cap are inside the solid it cuts (the faces between a mother volume and its daughters)
    bad |= ~tcap[I] & behind_cap(P, eroded)
    # a second, fine look from every direction: what lies a little behind a seen surface (the inner face of a wall,
    # the back of a plate) goes, so it cannot show through between the discs in front
    vis, near = visibility(P, dirs, pref, pix=0.025, tol=0.012, nrm=N)
    keep = vis & ~bad
    W = np.where(near, 1.0, 0.5)
    P, N, I, UV, YK, W = P[keep], N[keep], I[keep], UV[keep], YK[keep], W[keep]
    log('after the fine look:', len(P))
    cell = cell_t[I] / np.sqrt(W)
    part = tpart[I]
    for _ in range(6):                                   # cells finer or coarser until the budget is met
        keep = thin(P, cell, part * 4 + (W < 1), rng)
        r = len(keep) / args.points
        if 0.98 < r <= 1.0:
            break
        log('budget: %d points, cells x %.3f' % (len(keep), np.sqrt(r) * 1.004))
        cell = cell * np.sqrt(r) * 1.004
        S = S * np.sqrt(r) * 1.004
    P, N, I, UV, YK, cell, part = P[keep], N[keep], I[keep], UV[keep], YK[keep], cell[keep], part[keep]
    log('after thinning:', len(P), {PARTS[k][0]: int((part == k).sum()) for k in PARTS})

    # 3. occlusion on both sides; the normal toward the more open one
    ao2 = ambient(occ, P, N, rng)
    flip = ao2[:, 1] > ao2[:, 0]
    N[flip] *= -1
    ao = np.max(ao2, 1)
    # 16 cones leave noise from point to point: average over 9 cm cells of the same part and facing, half and half
    c = np.floor(P / 0.09).astype(np.int64)
    face = np.argmax(np.abs(N), 1) * 2 + (N[np.arange(len(N)), np.argmax(np.abs(N), 1)] > 0)
    h = (c[:, 0] * 73856093) ^ (c[:, 1] * 19349663) ^ (c[:, 2] * 83492791) ^ ((part * 8 + face).astype(np.int64) * 2654435761)
    _, inv_h = np.unique(h, return_inverse=True)
    mean = np.bincount(inv_h, weights=ao) / np.bincount(inv_h)
    ao = 0.35 * ao + 0.65 * mean[inv_h]
    log('ambient occlusion: mean', ao.mean().round(3))

    # 4. colour
    alb, mat = colour(part, P, N, cell, tobj[I], tpk[I], UV, YK[:, 0])

    # 5. order: ranked by stratified levels, so each prefix of files is an even sample
    n = len(P)
    cuts = [args.far + args.step * k for k in range(0, (n - args.far) // args.step + 1) if args.far + args.step * k < n]
    fr = [c / n for c in cuts]
    level = np.full(n, len(fr), np.int32)
    r = rng.random(n)
    for L in range(len(fr) - 1, -1, -1):                 # coarsest last, so the smallest level wins
        qq = P / (cell / np.sqrt(fr[L]))[:, None] + hash01(L, 9)
        c = np.floor(qq).astype(np.int64)
        h = (c[:, 0] * 73856093) ^ (c[:, 1] * 19349663) ^ (c[:, 2] * 83492791) ^ (part.astype(np.int64) * 2654435761)
        o = np.lexsort((((qq - c - 0.5) ** 2).sum(1), h))
        first = np.zeros(n, bool)
        first[o[np.r_[True, h[o][1:] != h[o][:-1]]]] = True
        level[first] = L
    order = np.lexsort((r, level))
    # the disc: about one cell wide, so the stratified points close the surface (spacing in the header is S)
    radius = 0.86 * cell / S
    data = [P, N, alb, ao, mat, radius, part]
    data = [d[order] for d in data]
    # hand them to write_cloud in the inverse of its own shuffle, so the files keep this order
    inv = np.argsort(np.random.default_rng(1).permutation(n))
    data = [d[inv] for d in data]
    for f in os.listdir(os.path.dirname(args.out)):
        if f.startswith(os.path.basename(args.out) + '.') and f.endswith('.bin'):
            os.remove(os.path.join(os.path.dirname(args.out), f))
    files = write_cloud(args.out, *data, spacing=S, splits=cuts, seed=1)
    chk = read_cloud([files[0][0]])
    want = P[order][:len(chk['pos'])]
    assert np.abs(chk['pos'] - want).max() < 0.002, 'write_cloud did not keep the order'
    log('levels: file 0 has', len(chk['pos']), 'points;', 'in level 0:', int((level == 0).sum()))
    tot = 0
    for f, size in files:
        tot += size
        print(f'{os.path.relpath(f, ROOT)}  {size / 1e6:6.2f} MB  (with the files before: {tot / 1e6:6.2f} MB)')
    print('points', n, 'spacing', round(S, 4), 'radius range', radius.min().round(2), radius.max().round(2))
    # the structure weight of each point (byte 15), for the page's light look
    import cloud_features
    cloud_features.main(args.out)


if __name__ == '__main__':
    main()
