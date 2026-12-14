"""Generate the inline globe masks from Natural Earth 1:50m GeoJSON.
Usage: python3 scripts/company_globe.py ne_50m_land.geojson ne_50m_admin_0_countries.geojson
Source: https://github.com/nvkelso/natural-earth-vector/tree/master/geojson
"""
import json,math,bisect,sys
from pathlib import Path
def scan(features):
 rows={}
 for f in features:
  g=f['geometry']
  for poly in ([g['coordinates']] if g['type']=='Polygon' else g['coordinates']):
   for ring in poly:
    for (x,y),(a,b) in zip(ring,ring[1:]):
     for k in range(math.ceil(min(y,b)*40),math.ceil(max(y,b)*40)):
      rows.setdefault(k,[]).append(x+(a-x)*(k/40-y)/(b-y))
 for row in rows.values():row.sort()
 return rows
land=scan(json.load(open(sys.argv[1]))['features'])
kor=scan([f for f in json.load(open(sys.argv[2]))['features'] if f['properties']['ADM0_A3']=='KOR'])
def mask(n):
 bits=[];highlight=[]
 for i in range(n):
  r=math.sqrt(i/n);a=i*2.39996323
  c=math.asin(r)*(.34+.66*r**3);s=math.sin(c);z=math.cos(c)
  p=math.radians(36.3)
  lat=math.asin(math.sin(p)*z-math.cos(p)*s*math.sin(a))
  lon=127.8+math.degrees(math.atan2(s*math.cos(a),math.cos(p)*z+math.sin(p)*s*math.sin(a)))
  if lon>180:lon-=360
  k=round(math.degrees(lat)*40)
  bits.append(bisect.bisect(land.get(k,[]),lon)%2)
  if bisect.bisect(kor.get(k,[]),lon)%2:highlight.append(i)
 print(n,len(highlight))
 return ''.join('%x'%sum(bits[i+j]<<j for j in range(4)) for i in range(0,n,4)),highlight
out='// Natural Earth 1:50m land and admin-0, four land samples per hexadecimal digit.\nconst masks={\n'
for n in [11664,30976]:
 h,k=mask(n)
 out+=str(n)+":{land:\n"+"+\n".join("'"+h[i:i+110]+"'" for i in range(0,len(h),110))+",korea:new Set("+str(k)+")},\n"
target=Path(__file__).resolve().parents[1]/'docs/design/previews/particles.js'
source=target.read_text()
target.write_text(source[:source.index('// Natural Earth')]+out+'};\n'+source[source.index('// 말:'):])
