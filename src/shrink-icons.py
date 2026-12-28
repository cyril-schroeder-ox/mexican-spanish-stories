"""python3 src/shrink-icons.py: run after icons.mjs. Stores the icons with 256 colours, about a fifth of the size (needs pillow and numpy)."""
import os
import numpy as np
from PIL import Image
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'assets')
for name in ['icon-192', 'icon-512', 'mask-192', 'mask-512']:
    path = os.path.join(A, name + '.png')
    before, im = os.path.getsize(path), Image.open(path).convert('RGBA')
    px = np.array(im)
    # The opaque part gets most of the palette; the soft edge of the rounded corners a few entries with transparency.
    solid = Image.fromarray(px[..., :3]).quantize(208, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.FLOYDSTEINBERG)
    pal = (solid.getpalette() + [0] * 768)[:624]
    idx, alpha = np.array(solid), px[..., 3]
    trans = [255] * 208
    if alpha.min() < 255:
        soft = alpha < 255
        edge = Image.fromarray(px[soft].reshape(1, -1, 4)).quantize(48, method=Image.Quantize.FASTOCTREE)
        colours = np.array(edge.getpalette('RGBA')).reshape(-1, 4)
        idx[soft] = np.array(edge)[0] + 208
        pal += colours[:, :3].ravel().tolist()
        trans += colours[:, 3].tolist()
    out = Image.fromarray(idx, 'P')
    out.putpalette(pal)
    out.save(path, optimize=True, **({'transparency': bytes(trans)} if len(trans) > 208 else {}))
    print(name, before, os.path.getsize(path))
