"""Trace only the white lettering from the supplied 900 × 1600 reference.

Development tool. Requires Pillow, numpy, scipy and potracer.
Usage: python3 tools/vision-lettering.py /path/to/reference.webp
Writes the SVG path as JSON to stdout. The reference image is not bundled.
"""
import json
import sys

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage
import potrace

image = Image.open(sys.argv[1]).convert("RGB")
if image.size != (900, 1600):
    raise ValueError("Expected the original 900 × 1600 reference")
rgb = np.asarray(image).astype(float)
region = Image.new("L", image.size)
draw = ImageDraw.Draw(region)
draw.polygon([(110,814),(165,800),(218,793),(270,773),(331,754),(391,722),(455,701),(530,681),(615,667),(694,665),(731,677),(741,726),(697,750),(638,766),(571,783),(494,807),(410,833),(327,862),(240,889),(163,905),(110,896)],fill=255)
draw.polygon([(218,887),(276,861),(345,839),(413,815),(493,792),(570,779),(640,765),(680,775),(687,811),(642,838),(567,861),(493,886),(407,916),(326,943),(251,950),(213,932)],fill=255)
low, high = rgb.min(2), rgb.max(2)
alpha = np.clip((low-211)/35,0,1)*np.clip((34-(high-low))/15,0,1)*np.asarray(region)
alpha = alpha.astype("uint8")
labels, count = ndimage.label(alpha > 90)
sizes = np.bincount(labels.ravel())
keep = {i for i in range(1,count+1) if sizes[i] > 100}
for i in range(1,count+1):
    ys, xs = np.where(labels == i)
    if len(xs)>15 and (540<xs.mean()<575 and 700<ys.mean()<730 or 375<xs.mean()<395 and 845<ys.mean()<865):
        keep.add(i)
support = ndimage.binary_dilation(np.isin(labels,list(keep)),iterations=2)
clean = Image.fromarray(np.where(support,alpha,0).astype("uint8"))
clean = clean.crop((85,650,755,965)).resize((1340,630),Image.Resampling.BICUBIC)
trace = potrace.Bitmap(~(np.asarray(clean)>115)).trace(turdsize=8,alphamax=1.0,opttolerance=.6)
def point(p):
    return f"{p.x/2+85:.2f},{p.y/2+650:.2f}"
path = ""
for curve in trace:
    path += "M"+point(curve.start_point)
    for segment in curve.segments:
        if isinstance(segment,potrace.CornerSegment):
            path += "L"+point(segment.c)+" "+point(segment.end_point)
        else:
            path += "C"+point(segment.c1)+" "+point(segment.c2)+" "+point(segment.end_point)
    path += "Z"
json.dump(path,sys.stdout)
sys.stdout.write("\n")
