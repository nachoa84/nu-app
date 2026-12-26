# Generates the hand-drawn outlines embedded in dream-board-v1.js.
# Development only: python3 -m pip install fonttools shapely
# Run: python3 tools/vision-lettering.py > /tmp/vision-lettering.json
import math,json,sys
from fontTools.svgLib.path import parse_path
from fontTools.pens.basePen import BasePen
from shapely.geometry import Point,LineString
from shapely.ops import unary_union
from shapely.geometry.polygon import orient
# Hand-drawn pen movements, with a common exit near the baseline.
glyphs={
'T':(49,["M2 16 C15 2 36 4 59 1","M37 5 C31 23 27 47 21 65 C19 71 13 71 10 65","M21 64 C30 69 40 64 49 60"]),
'o':(46,["M0 62 C8 57 11 41 23 39 C35 36 39 45 34 57 C29 68 20 73 12 68 C3 63 9 48 18 42 C23 39 29 40 32 45 C35 50 36 63 41 64 C43 65 45 62 46 60"]),
'd':(49,["M0 62 C8 57 13 41 25 39 C36 38 36 48 31 59 C25 71 10 73 8 63 C6 54 18 39 29 40 C33 40 35 43 35 47 C41 31 46 12 50 3 C52 -2 56 2 53 9 C50 25 40 48 36 61 C34 70 41 70 49 60"]),
'f':(43,["M0 62 C10 57 21 39 28 21 C34 4 43 -4 47 3 C51 12 38 27 30 39 C24 53 21 70 16 82 C12 93 6 99 3 94 C-2 86 12 69 20 57 C25 51 29 48 32 46","M12 40 C22 37 33 37 42 37","M25 57 C24 66 29 70 34 66 C38 65 41 62 43 60"]),
'u':(46,["M0 62 C6 58 10 47 14 40 C12 49 5 66 12 69 C19 73 30 53 36 40 C32 53 26 67 33 68 C37 69 42 65 46 60"]),
'n':(49,["M0 62 C6 57 10 46 14 40 C11 50 9 59 8 67 C15 54 24 39 32 40 C43 41 30 62 35 67 C39 71 44 65 49 60"]),
'c':(40,["M0 62 C7 55 14 39 26 39 C35 39 35 47 29 48 C25 47 28 41 24 42 C14 45 7 63 16 68 C22 72 34 66 40 60"]),
'i':(26,["M0 62 C5 59 10 48 15 40 C11 51 6 65 13 68 C17 70 22 64 26 60","M18 27 L19 25"]),
'a':(47,["M0 62 C8 57 12 40 26 39 C35 38 36 45 31 57 C26 70 12 73 8 65 C5 55 16 40 27 40 C32 40 35 43 35 46","M35 40 C32 50 26 66 33 68 C37 70 43 65 47 60"]),
'm':(72,["M0 62 C6 57 10 46 14 40 C11 50 9 59 8 67 C15 54 24 39 31 40 C38 41 29 59 28 67 C35 55 44 40 52 40 C63 40 49 62 55 67 C60 71 67 65 72 60"]),
'v':(45,["M0 62 C7 56 10 47 13 41 C15 39 16 44 15 50 C13 62 15 69 20 68 C27 67 38 48 39 42 C40 38 37 37 35 40 C32 47 39 50 45 47 C43 53 42 58 45 62"]),
'r':(44,["M0 62 C8 55 13 44 16 39 C19 34 22 37 20 43 C17 48 22 49 27 46 C30 42 32 42 34 44 C29 51 25 64 31 67 C35 70 40 64 44 60"])
}
class Flat(BasePen):
 def __init__(self):super().__init__(None);self.lines=[];self.line=[]
 def _moveTo(self,p):self.line=[p]
 def _lineTo(self,p):self.line.append(p)
 def _curveToOne(self,a,b,c):
  p=self.line[-1]
  for j in range(1,31):
   t=j/30;s=1-t;self.line.append((s**3*p[0]+3*s*s*t*a[0]+3*s*t*t*b[0]+t**3*c[0],s**3*p[1]+3*s*s*t*a[1]+3*s*t*t*b[1]+t**3*c[1]))
 def _endPath(self):
  if len(self.line)>1:self.lines.append(self.line)
  self.line=[]
 def _closePath(self):self._endPath()
def outline(text,target,phase):
 shapes=[];cursor=0
 for index,ch in enumerate(text):
  if ch==' ':cursor+=18;continue
  width,strokes=glyphs[ch]
  sy=1+0.055*math.sin(index*2.1+phase);dy=2.8*math.sin(index*1.7+phase)
  for j,path in enumerate(strokes):
   pen=Flat();parse_path(path,pen);pen._endPath()
   for line in pen.lines:
    pts=[(cursor+x+(70-y)*.18, (y-60)*sy+dy) for x,y in line]
    # A slightly angled felt nib, with gentle pressure variation.
    for k,(x,y) in enumerate(pts):
     a=pts[max(0,k-1)];b=pts[min(len(pts)-1,k+1)]
     dx=b[0]-a[0];dy1=b[1]-a[1];norm=math.hypot(dx,dy1) or 1
     pressure=3.1+1.35*abs(dy1/norm)+.32*math.sin(k*.22+index)
     if ch=='i' and j==1:pressure=3.8
     shapes.append(Point(x,y).buffer(pressure,quad_segs=6))
  cursor+=width
 shape=unary_union(shapes).simplify(.10,preserve_topology=True)
 xmin,ymin,xmax,ymax=shape.bounds;scalex=target/(xmax-xmin);cx=(xmin+xmax)/2;cy=(ymin+ymax)/2
 def fmt(v):
  v=round(v,2);return str(int(v)) if v==int(v) else str(v)
 def ring(coords):
  pts=list(coords)[:-1]
  pts=[((x-cx)*scalex,(y-cy)*.94) for x,y in pts]
  mids=[((pts[i-1][0]+p[0])/2,(pts[i-1][1]+p[1])/2) for i,p in enumerate(pts)]
  d='M'+','.join(map(fmt,mids[0]))
  for i,p in enumerate(pts):d+='Q'+','.join(map(fmt,p))+' '+','.join(map(fmt,mids[(i+1)%len(pts)]))
  return d+'Z'
 polys=[shape] if shape.geom_type=='Polygon' else list(shape.geoms)
 result=''
 for p in polys:
  if p.geom_type!='Polygon':continue
  p=orient(p,1);result+=ring(p.exterior.coords)
  for h in p.interiors:result+=ring(h.coords)
 return result
out=[outline('Todo funciona',750,0),outline('a mi favor',550,1.8)]
json.dump(out,sys.stdout,ensure_ascii=False)
sys.stdout.write('\n')
