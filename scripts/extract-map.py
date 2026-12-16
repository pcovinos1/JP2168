"""python3 scripts/extract-map.py Lima.osm.pbf (pip install osmium).
Source https://download.bbbike.org/osm/bbbike/Lima/ © OpenStreetMap contributors, ODbL 1.0.
Output: type, label, alternating longitude/latitude in 1e-5 degrees relative to -77,-12.
"""
import json
import sys
import osmium

features = []
class Extract(osmium.SimpleHandler):
    def way(self, way):
        t = way.tags
        road = t.get('highway', '').split('_')[0]
        if t.get('natural') == 'coastline':
            kind = 'shore'
        elif t.get('natural') == 'water' or t.get('landuse') == 'reservoir':
            kind = 'water'
        elif (t.get('leisure') in ('park','garden','golf_course','pitch','recreation_ground')
              or t.get('landuse') in ('grass','forest','recreation_ground','village_green')
              or t.get('natural') in ('wood','grassland','scrub')):
            kind = 'park'
        elif road in ('motorway','trunk','primary','secondary','tertiary'):
            kind = 'avenue' if road != 'tertiary' else 'major'
        elif road in ('residential','living','unclassified','pedestrian','road'):
            kind = 'street'
        elif road in ('service','path','cycleway','footway','steps'):
            kind = 'path'
        else:
            return
        pts = [(round((n.lon+77)*1e5), round((n.lat+12)*1e5)) for n in way.nodes if n.location.valid()]
        if not any(-7500<x<-3200 and -11500<y<-7300 for x,y in pts):
            return
        label = t.get('name','') if kind not in ('water','path') else ''
        features.append([kind,label,[p for xy in pts for p in xy]])
Extract().apply_file(sys.argv[1], locations=True)
with open('src/data/san-isidro.json','w') as out:
    json.dump(features,out,separators=(',',':'),ensure_ascii=False)
