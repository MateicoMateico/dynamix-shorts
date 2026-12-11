import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
src, dst = sys.argv[1], sys.argv[2]
im = np.asarray(Image.open(src).convert('RGB')).astype(np.float32)
H, W, _ = im.shape
near = (im.min(axis=2) >= 248)
lab, n = nd.label(near)
border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
bg = np.isin(lab, list(border))
# enclosed near-white holes: background unless ringed by dark (the white bolt)
for k in range(1, n+1):
    if k in border: continue
    comp = lab == k
    if comp.sum() < 40: continue
    ring = nd.binary_dilation(comp, iterations=3) & ~comp & ~near
    if ring.sum() == 0: continue
    dark = (im[ring].max(axis=1) < 80).mean()
    if dark < 0.6:
        bg |= comp
# band: within 3px of bg, not bg
dist = nd.distance_transform_edt(~bg)
band = (~bg) & (dist <= 3)
core = (~bg) & (~band)
# nearest core pixel color for each pixel
_, (iy, ix) = nd.distance_transform_edt(~core, return_indices=True)
F = im[iy, ix]
alpha = np.ones((H, W), np.float32)
alpha[bg] = 0
d = 255 - F
num = 255 - im
w = (d > 30).astype(np.float32)
est = np.where(w.sum(2) > 0, (num * w).sum(2) / np.maximum((d * w).sum(2), 1e-3), 1.0)
est = np.clip(est, 0, 1)
alpha[band] = est[band]
# unpremultiply color in band: C = (p - (1-a)*255)/a, fallback F
a3 = alpha[..., None]
col = np.where(a3 > 0.05, (im - (1 - a3) * 255) / np.maximum(a3, 1e-3), F)
col = np.clip(col, 0, 255)
out = im.copy()
out[band] = col[band]
rgba = np.dstack([out, alpha * 255]).astype(np.uint8)
img = Image.fromarray(rgba, 'RGBA')
img = img.crop(img.getbbox())
img.save(dst)
print(dst, img.size)
