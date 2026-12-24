"""Write and read the front page's point clouds (format: site/front/src/objects/cloud.js, version 1).

    write_cloud(stem, pos, nrm, albedo, ao, material, radius, part, spacing, splits=(k0, k1, ...), seed=1)
      pos (N,3) float, nrm (N,3) unit, albedo (N,3) sRGB 0..1, ao (N,) 0..1, material (N,) int 0..4,
      radius (N,) in units of spacing (1.0 = one spacing), part (N,) int 0..255.
      The points are shuffled (seeded), then written as stem.0.bin with the first splits[0] points, stem.1.bin with the
      next ones up to splits[1], ..., and the last file with the rest. Every file carries the whole cloud's min, max,
      spacing and total count, so any prefix of the files is an even sample of the object. Returns the file paths and sizes.
    read_cloud(paths) -> dict of arrays (the inverse, for checks)
    Byte 15 of each record (zero here) is the structure weight, written afterwards by cloud_features.py (header flag 1).
"""
import numpy as np, struct

HEADER, STRIDE = 64, 16


def _oct(n):
    n = n / np.maximum(np.abs(n).sum(1, keepdims=True), 1e-12)
    x, y, z = n[:, 0], n[:, 1], n[:, 2]
    ox = np.where(z >= 0, x, (1 - np.abs(y)) * np.sign(x + (x == 0)))
    oy = np.where(z >= 0, y, (1 - np.abs(x)) * np.sign(y + (y == 0)))
    return np.clip(np.round(np.stack([ox, oy], 1) * 127), -127, 127).astype(np.int8)


def _unoct(e):
    e = e.astype(np.float32) / 127
    n = np.stack([e[:, 0], e[:, 1], 1 - np.abs(e[:, 0]) - np.abs(e[:, 1])], 1)
    neg = n[:, 2] < 0
    n[neg, 0], n[neg, 1] = (1 - np.abs(n[neg, 1])) * np.sign(n[neg, 0]), (1 - np.abs(n[neg, 0])) * np.sign(n[neg, 1])
    return n / np.linalg.norm(n, axis=1, keepdims=True)


def write_cloud(stem, pos, nrm, albedo, ao, material, radius, part, spacing, splits=(), seed=1):
    pos = np.asarray(pos, np.float64); n = len(pos)
    order = np.random.default_rng(seed).permutation(n)
    lo, hi = pos.min(0), pos.max(0); span = np.where(hi - lo > 0, hi - lo, 1)
    rec = np.zeros((n, STRIDE), np.uint8)
    q = np.clip(np.round((pos - lo) / span * 65535), 0, 65535).astype('<u2')
    rec[:, 0:6] = q.view(np.uint8).reshape(n, 6)
    rec[:, 6:8] = _oct(np.asarray(nrm, np.float64)).view(np.uint8)
    rec[:, 8:11] = np.clip(np.round(np.asarray(albedo) * 255), 0, 255).astype(np.uint8)
    rec[:, 11] = np.clip(np.round(np.asarray(ao) * 255), 0, 255).astype(np.uint8)
    rec[:, 12] = np.asarray(material, np.uint8)
    rec[:, 13] = np.clip(np.round(np.asarray(radius) * 64), 1, 255).astype(np.uint8)
    rec[:, 14] = np.asarray(part, np.uint8)
    rec = rec[order]
    cuts = [0, *[min(int(k), n) for k in splits], n]
    out = []
    for i in range(len(cuts) - 1):
        a, b = cuts[i], cuts[i + 1]
        head = bytearray(HEADER)
        struct.pack_into('<4sHHI3f3ff', head, 0, b'TWPC', 1, 0, b - a, *lo.astype(np.float32), *hi.astype(np.float32), float(spacing))
        struct.pack_into('<II', head, 40, n, i)  # the whole cloud's count, and this file's place among its parts
        path = f'{stem}.{i}.bin'
        with open(path, 'wb') as f: f.write(bytes(head)); f.write(rec[a:b].tobytes())
        out.append((path, HEADER + (b - a) * STRIDE))
    return out


def read_cloud(paths):
    recs, head = [], None
    for p in paths:
        raw = open(p, 'rb').read()
        magic, ver, _, count, *rest = struct.unpack_from('<4sHHI3f3ff', raw, 0)
        assert magic == b'TWPC' and ver == 1
        head = head or {'min': np.array(rest[0:3]), 'max': np.array(rest[3:6]), 'spacing': rest[6]}
        recs.append(np.frombuffer(raw, np.uint8, count * STRIDE, HEADER).reshape(count, STRIDE))
    rec = np.concatenate(recs); n = len(rec)
    q = rec[:, 0:6].copy().view('<u2').reshape(n, 3).astype(np.float64) / 65535
    span = head['max'] - head['min']
    return {'pos': head['min'] + q * span, 'nrm': _unoct(rec[:, 6:8].copy().view(np.int8)), 'albedo': rec[:, 8:11] / 255, 'ao': rec[:, 11] / 255,
            'material': rec[:, 12], 'radius': rec[:, 13] / 64, 'part': rec[:, 14], **head}


if __name__ == '__main__':  # round trip check
    import tempfile, os
    rng = np.random.default_rng(3); N = 1000
    p = rng.normal(size=(N, 3)); nv = rng.normal(size=(N, 3)); nv /= np.linalg.norm(nv, axis=1, keepdims=True)
    d = tempfile.mkdtemp(); files = write_cloud(os.path.join(d, 't'), p, nv, rng.random((N, 3)), rng.random(N), np.zeros(N), np.ones(N), np.zeros(N), 0.1, splits=(100,))
    c = read_cloud([f for f, _ in files]); j = np.random.default_rng(1).permutation(N)  # the writer's order
    assert np.abs(c['pos'] - p[j]).max() < (p.max(0) - p.min(0)).max() / 60000
    assert np.abs(np.einsum('ij,ij->i', c['nrm'], nv[j]) - 1).max() < 2e-3
    print('ok', files)
