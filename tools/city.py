"""Generate the cartographic base (Python 3.12, Shapely 2). All units are fictional."""
from pathlib import Path
from math import atan2, cos, sin, degrees, radians, hypot
from collections import defaultdict
from random import Random
from shapely import Polygon, LineString, Point, box, unary_union, make_valid
from shapely.ops import split, polygonize
from shapely.affinity import rotate
from shapely.prepared import prep

rng = Random(537)
rand, pick, unit = rng.uniform, rng.choice, rng.random
svg = ['<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1020" viewBox="0 0 1600 1020" stroke-linejoin="round" stroke-linecap="round">',
       '<title>虹滨市地形与街廓</title><defs><linearGradient id="ocean" x1=".25" y1="0" x2=".4" y2="1"><stop stop-color="#8bd5df"/><stop offset="1" stop-color="#77c5d8"/></linearGradient></defs>']
put = svg.append
def num(x):
    return ('%.1f'%x).removesuffix('.0')
def seq(points):
    return 'M'+' '.join(num(x)+','+num(y) for x,y in points)
def geom(p):
    if p.is_empty: return ''
    if p.geom_type=='Polygon': return seq(p.exterior.coords[:-1])+'Z'+''.join(seq(r.coords[:-1])+'Z' for r in p.interiors)
    if hasattr(p,'geoms'): return ''.join(geom(c) for c in p.geoms)
    return seq(p.coords) if p.geom_type!='Point' else ''
def polys(p):
    if p.geom_type=='Polygon' and not p.is_empty: yield p
    elif hasattr(p,'geoms'):
        for q in p.geoms: yield from polys(q)
def shape(d,fill='none',stroke='',width=1,attrs=''):
    if not isinstance(d,str): d=geom(d)
    if not d: return
    pen=(' stroke="'+stroke+'" stroke-width="'+str(width)+'"') if stroke else ''
    put(f'<path fill="{fill}" fill-rule="evenodd"{pen} d="{d}" {attrs}/>')
def line(d,c,w,more=''): shape(d,'none',c,w,more)
def dot(x,y,r,c):
    put(f'<circle fill="{c}" cx="{num(x)}" cy="{num(y)}" r="{num(r)}"/>')
def smooth(ps,n=2,closed=False):
    pts=list(ps)
    for _ in range(n):
        a=[] if closed else [pts[0]]
        for (x,y),(u,v) in zip(pts,pts[1:]+(pts[:1] if closed else [])):
            a.extend([(.75*x+.25*u,.75*y+.25*v),(.25*x+.75*u,.25*y+.75*v)])
        pts=a if closed else a+[pts[-1]]
    return pts
def path(ps,n=2): return LineString(smooth(ps,n))
def area(ps,n=2): return Polygon(smooth(ps,n,True)).buffer(0)
def island(x,y,rx,ry,steps=30):
    return area([(x+rx*rand(.8,1.19)*sin(i*6.283/steps),y+ry*rand(.82,1.12)*cos(i*6.283/steps)) for i in range(steps)])
def grouped(groups):
    for color,parts in groups.items(): shape(''.join(parts),color)
def group(name): put(f'<g id="{name}">')
end=lambda: put('</g>')
# Headlands, sandy beaches, commercial and fishing quays.
coast = [(-40,-180),(44,-80),(92,0),(88,36),(124,58),(142,109),(118,146),(121,168),
 (78,189),(62,214),(105,230),(108,246),(145,259),(128,291),(87,314),(108,334),(93,365),(64,368),
 (54,399),(67,426),(37,442),(30,487),(53,506),(94,509),(135,523),(138,546),(164,570),(151,587),
 (163,610),(173,620),(200,619),(224,596),(257,609),(269,633),(310,647),(355,640),
 (382,658),(370,680),(397,716),(428,716),(454,735),(473,758),(504,765),(548,752),
 (578,735),(613,729),(688,754),(770,757),(795,762),(882,760),(930,760),(953,737),
 (1003,755),(1049,743),(1072,773),(1092,755),(1099,726),(1122,711),(1121,690),
 (1144,672),(1195,657),(1211,676),(1233,676),(1261,648),(1316,638),(1343,589),
 (1387,573),(1412,579),(1443,561),(1468,560),(1496,538),(1474,519),(1447,485),(1494,466),
 (1529,465),(1547,415),(1528,380),(1529,334),(1552,312),(1522,282),(1470,274),
 (1453,250),(1411,233),(1401,201),(1414,177),(1439,145),(1431,106),(1508,74),(1490,30),
 (1531,21),(1554,-110),(1590,-180)]
land=area(coast)
harbor=unary_union([box(677,684,981,754),box(896,730,965,788),box(682,728,767,776),box(778,741,884,794),
 box(1027,716,1104,775),box(1050,728,1116,770),box(923,755,984,775),box(745,700,895,778),
 box(645,712,716,760),box(1390,312,1536,445)])
land=land.union(harbor)
for x,y,w in [(660,747,10),(702,756,13),(743,735,19),(785,766,16),(816,735,20),(854,757,13),(902,754,15),(943,770,7),(1070,732,17)]:
    land=land.difference(box(x,y,x+w,825))
isles=[island(*t) for t in [(89,617,37,20),(117,635,13,9),(162,687,21,10),(229,673,8,7),(307,728,11,7),(357,748,9,5),(381,766,8,6),(593,785,13,7),(1273,727,46,19),(1220,744,17,9),(1314,712,13,9),(1403,661,11,7),(1488,625,22,17),(1475,654,11,7),(1524,618,9,6),(1544,193,35,24),(1508,204,12,7),(34,94,15,18)]]
isles=unary_union(isles)
shore=land.union(isles)
group("shelf")
put('<rect width="1600" height="1020" fill="url(#ocean)"/>')
for w,c in [(146,'#81ccdb'),(107,'#8cd3dd'),(70,'#97dbe0'),(44,'#a2e2e2'),(24,'#b2e9e5'),(12,'#cff2e6')]:
    shape(shore.buffer(w,quad_segs=5).simplify(.95),c)
line(shore.buffer(66).simplify(.8),'#c5edf0',1,'stroke-dasharray="4 7"')
for _ in range(530):
    x,y=rand(0,1600),rand(0,1020)
    if not shore.contains(Point(x,y)):
        l=rand(4,23)
        line('M%s,%sh%s'%(num(x),num(y),num(l)),pick(['#ddffff','#c4f6f3','#ecffff']),rand(.45,1.35).__round__(1),'opacity=".58"')
for x in range(40,1601,160): line('M%d,0v1020'%x,'#def8fa',.65,'opacity=".43" stroke-dasharray="1 5"')
for y in range(50,1021,160): line('M0,%dh1600'%y,'#def8fa',.65,'opacity=".43" stroke-dasharray="1 5"')
shape(shore,'#f6e4ae','#f9fff5',4)
shape(land.buffer(-3).simplify(.6),'#d3e5ca','#ead9a5',1.2)
shape(isles.buffer(-3).simplify(.7),'#8fcba1')
shape(isles.buffer(-8).simplify(.7),'#64b296')
for x,y in [(482,742),(1288,630),(291,630),(1363,577)]:
    patch=land.intersection(box(x-76,y-41,x+76,y+40)).difference(land.buffer(-12))
    shape(patch.simplify(.6),'#ffe9ad')
end()
# Foothills, scalloped wooded ridges and contour lines.
group('uplands')
forest=land.buffer(-4)
shape(forest.simplify(.4),'#aad7ac')
for i,c in enumerate(['#9dd0a6','#8ac9a1','#79be96','#6bb594','#60ad8f','#51a589']):
    hills=[]
    for x,y,w,h in [(84,148,245,341),(348,25,278,201),(704,18,204,136),(918,-24,236,201),(1321,11,335,185),(1412,144,101,154),(130,346,64,146)]:
        hills.append(island(x,y,w*(1-i*.098),h*(1-i*.125),36))
    forest=unary_union(hills).intersection(forest)
    shape(forest.simplify(.7),c,'#8ec8a2',.55)
    line(forest.buffer(-8).simplify(.8),'#d1ebc5',.66,'opacity=".46"')
    line(forest.buffer(-14).simplify(.9),'#e2f0c6',.57,'opacity=".47"')
for pts in [[(104,33),(220,102),(260,72),(317,121),(402,41),(512,75),(570,-10)],
 [(924,147),(1049,45),(1112,89),(1231,78),(1420,18)],
 [(1279,-5),(1345,65),(1371,152),(1339,196),(1312,253)],
 [(207,331),(174,243),(207,191),(199,131),(277,29)]]:
    line(path(pts,3),'#f2ecbf',1.65,'stroke-dasharray="5 3"')
end()
# The river widens downstream; its bypasses enclose small planted islands.
river=path([(957,-44),(984,35),(899,99),(866,148),(882,206),(955,254),(969,313),(939,347),(923,400),(919,446),(955,484),(1013,526),(1010,582),(974,617),(992,673),(1022,713),(1012,824)],3)
creeks=[path(a,3) for a in [[(163,38),(309,123),(363,221),(406,248),(532,253),(632,338),(708,339),(761,324),(829,340),(891,414),(922,419)],
 [(1400,59),(1288,158),(1266,212),(1303,289),(1302,376),(1209,451),(1177,503),(1184,579),(1125,618),(1042,643),(982,634)],
 [(916,443),(889,481),(868,510),(916,554),(910,626),(854,657),(837,718),(835,762)],
 [(625,340),(566,368),(504,459),(419,476),(408,547),(449,593),(466,706),(457,754)]]]
main_water=unary_union([river.buffer(10),river.intersection(box(0,310,1600,800)).buffer(3+10),river.intersection(box(0,495,1600,800)).buffer(18),river.intersection(box(0,642,1600,800)).buffer(23)])
lakes=unary_union([island(274,175,51,21),island(1223,104,50,24),island(291,548,41,18),island(674,282,26,14),island(1048,573,28,16),island(594,647,23,12)])
water=main_water.union(lakes).union(unary_union([c.buffer(4.6) for c in creeks]))
parks=[(207,259,79,35),(546,225,60,34),(757,137,67,36),(290,549,78,43),(591,642,66,38),
 (1041,575,49,39),(670,282,61,34),(1341,515,42,34),(1197,185,40,28),(853,226,35,45),
 (343,355,32,22),(376,619,35,17),(777,617,47,19),(1151,361,39,27),(1016,359,30,40),
 (1268,442,39,30),(475,570,32,29),(809,390,30,17),(154,449,28,51),(182,581,57,28)]
gardens=unary_union([island(*p,steps=19) for p in parks]).intersection(land.buffer(-7))
city_limit=area([(130,377),(229,333),(243,219),(409,170),(445,119),(644,157),(656,75),(825,92),(884,170),(971,212),(1022,105),(1136,111),(1160,154),(1280,154),(1409,229),(1588,258),(1630,635),(1126,900),(600,851),(152,775),(-10,453)],2)
urban=land.buffer(-10).intersection(city_limit).union(harbor.intersection(land.buffer(-4)))
airport=area([(1361,313),(1517,313),(1518,445),(1364,445)],1)
# Arterial roads, with specific bridges across 虹川 and ring-road intersections.
trunks=[
 [(19,486),(181,473),(324,440),(469,443),(592,442),(752,430),(862,395),(960,398),(1153,392),(1269,367),(1437,377),(1552,364)],
 [(145,497),(167,552),(239,583),(336,595),(465,627),(561,661),(726,704),(906,690),(1040,682),(1125,649),(1280,594),(1356,561),(1413,447),(1419,354)],
 [(272,590),(265,398),(306,328),(432,296),(642,256),(823,250),(1010,282),(1201,276),(1316,342),(1347,472),(1276,600)],
 [(681,-12),(682,100),(718,172),(681,246),(697,358),(668,446),(679,540),(674,649),(700,731)],
 [(1250,72),(1257,251),(1231,320),(1224,433),(1239,523),(1215,622)],
 [(96,399),(260,355),(394,388),(535,387),(707,359),(806,380),(906,456),(1042,511),(1237,520),(1437,536)],
 [(533,26),(545,248),(511,382),(479,508),(505,584),(529,732)],
 [(1019,8),(1052,222),(1088,342),(1074,455),(1104,592),(1101,725)],
 [(147,543),(317,515),(499,512),(638,552),(774,536),(881,528),(1034,495),(1226,448),(1443,437)]]
avenues=[
 [(44,437),(219,411),(394,390),(516,335),(692,312),(909,302),(1198,326),(1429,288)],
 [(243,264),(411,256),(538,229),(700,177),(858,196),(1077,182),(1283,219),(1394,294)],
 [(423,168),(555,193),(693,194),(827,226),(955,227),(1041,242),(1211,218),(1411,244)],
 [(288,373),(391,423),(500,465),(697,487),(879,476),(1055,442),(1216,477),(1437,483)],
 [(418,537),(538,570),(655,577),(823,574),(1047,573),(1218,575),(1350,565)],
 [(376,621),(516,596),(633,616),(831,614),(947,604),(1123,627),(1200,612)],
 [(471,680),(608,694),(737,674),(926,640),(1060,643)],
 [(234,333),(173,407),(192,466),(237,553),(224,642)],
 [(146,335),(135,451),(166,547)],[(341,195),(323,286),(326,421),(361,539),(344,682)],
 [(379,130),(421,232),(427,367),(392,478),(381,592),(420,728)],
 [(615,121),(587,219),(597,389),(581,496),(549,675)],
 [(627,199),(646,300),(640,426),(624,525),(622,740)],
 [(787,54),(813,213),(784,303),(764,483),(815,586),(782,753)],
 [(680,539),(731,581),(752,653),(749,758)],[(757,154),(731,299),(719,409),(721,532)],
 [(853,154),(872,319),(839,420),(836,520),(870,613),(904,761)],
 [(251,150),(259,217),(339,293),(455,362),(572,444),(674,544),(893,691)],
 [(1158,120),(1132,272),(1161,354),(1142,466),(1149,620)],
 [(1326,134),(1302,301),(1273,416),(1293,574)],[(1386,268),(1323,433),(1295,539),(1269,656)],
 [(349,505),(426,382),(516,341),(595,267),(730,253)],
 [(852,710),(887,642),(958,589),(1049,526),(1216,313)],
 [(913,717),(917,592),(946,524),(996,441),(1012,336),(889,225)],
 [(1284,238),(1182,398),(1170,557),(1057,697)]]
major=[path(t,3) for t in trunks]
secondary=[path(t) for t in avenues]
boulevards=unary_union(major+secondary)
inner=urban.difference(unary_union([water.buffer(6),gardens.buffer(.5),airport.buffer(5),boulevards.buffer(3)]))
shape(urban.simplify(.45),'#fffdf3')
shape(gardens.simplify(.5),'#a4d69c')
shape(urban.intersection(box(630,691,1111,805)).simplify(.4),'#ecedf0')
# Split curving arterial polygons into neighbourhood blocks, then place roofs
# along the local street axes. The original seed keeps the map reproducible.
blocks=defaultdict(list)
roofs=defaultdict(list)
seams=[]
decks=[]
trees=[]
def lots(p,ang,depth=0):
    if p.area<24:return
    cx,cy=p.centroid.coords[0]
    x,y,u,v=p.bounds
    industrial=cy>677 and 624<cx<1110
    west=cx<502
    target=rand(480,1090) if not industrial else rand(1650,3000)
    if depth<10 and (p.area>target or max(u-x,v-y)>(74 if not industrial else 118)):
        span=max(u-x,v-y)*1.55
        theta=radians(ang+rand(-3,3))
        c,s=cos(theta),sin(theta)
        positions=[((j-cx)*c+(k-cy)*s,(k-cy)*c-(j-cx)*s) for j,k in p.exterior.coords]
        a,b=zip(*positions)
        if max(a)-min(a)>max(b)-min(b):c,s=-s,c
        dx,dy=rand(-.125,.125)*span/2,rand(-.125,.125)*span/2
        cut=LineString([(cx+dx-c*span,cy+dy-s*span),(cx+dx+c*span,cy+dy+s*span)])
        parts=p.difference(cut.buffer(rand(.72,1.35)))
        for k in polys(parts):lots(k,ang,depth+1)
        return
    p=p.simplify(.68)
    park=unit()<.062
    close=(cx-671)**2+(cy-490)**2<165**2
    color=pick(['#b2dfac','#c4e2ac','#c2e6b6']) if park else pick(
        ['#cbd7e3','#d1ddea','#dce2ea'] if industrial else
        ['#f3d7bf','#f5dcc6','#f5dfc8','#f4d4bd','#ede3d8'] if close else
        ['#f4e7ce','#f7edd6','#f1e7da','#f7e4cc','#ece5d6'] if west else
        ['#f2e5d3','#f4e6cf','#f1dcd2','#f4dfcb','#eee0d5'])
    blocks[color].append(geom(p))
    if park:
        if p.area>240:trees.append((cx,cy))
        return
    if p.area<94:return
    # variable building footprints inside a single block
    c,s=cos(radians(ang)),sin(radians(ang))
    step=(12 if industrial else (7.5 if close else 5.9))
    prepared=prep(p)
    for i in range(-int((u-x)/step/2)-1,int((u-x)/step/2)+2):
        for j in range(-int((v-y)/step/2)-1,int((v-y)/step/2)+2):
            if unit()<.045:continue
            xx=cx+i*c*step-j*s*step+rand(-.6,.6)
            yy=cy+i*s*step+j*c*step+rand(-.6,.6)
            if not x<xx<u or not y<yy<v:continue
            a=rand(.20,.42)*step;b=rand(.18,.39)*step
            pts=[(xx+q*c-r*s,yy+q*s+r*c) for q,r in [(-a,-b),(a,-b),(a,b),(-a,b)]]
            if not prepared.contains(Polygon(pts)):continue
            clr=pick(['#a9bcd1','#b6c2d5','#92b2c5'] if industrial else
              ['#d0b8a3','#d6c3ad','#d7c8bc','#cdb9ae','#efc3a9','#c5bfba'] if close else
              ['#dccfbb','#ddd3c5','#e6c2aa','#d3cbbd','#e2ccb9','#c9c5bd'])
            roofs[clr].append(seq(pts)+'Z')
            if (i+j)%3==0:
                if close or industrial:
                    decks.append(seq([(xx+q*c-r*s,yy+q*s+r*c) for q,r in [(-a*.55,-b*.58),(a*.22,-b*.58),(a*.22,b*.10),(-a*.55,b*.1)]])+'Z')
                else:
                    seams.append(seq([(xx-c*a,yy-s*a),(xx+c*a,yy+s*a)]))
group('blocks')
for p in polys(inner):
    if p.area<50:continue
    x,y=p.representative_point().coords[0]
    ang=(-12 if y<360 else -5) if x<476 else (5 if y<490 else -2) if x<865 else pick([-12,-5,4,8,15])
    lots(p,ang+rand(-4,4))
grouped(blocks)
grouped(roofs)
line(''.join(seams),'#b1a69d',.22,'opacity=".55"')
shape(''.join(decks),'#f9eede')
end()

# Promenades, footpaths, conifers in the forest and deciduous park trees.
group('parks')
for x,y,w,h in parks:
    loop=island(x,y,w*.73,h*.69,18).boundary.intersection(gardens)
    line(loop.simplify(.5),'#e3f0bd',1.8)
    line(LineString([(x-w,y+4),(x+w,y-5)]).intersection(gardens),'#eaf4d0',1.4)
def pine(x,y,r):
    return seq([(x-r*.9,y+r*.5),(x-r*.55,y-.05*r),(x-r*.75,y-.05*r),(x,y-r*1.45),(x+r*.73,y-r*.05),(x+r*.55,y-.05*r),(x+.9*r,y+.5*r)])+'Z'
g=defaultdict(list)
for poly,n,tree in [(land.difference(urban.buffer(8)).difference(water.buffer(5)),1050,True),(gardens.difference(water),940,False)]:
    inside=prep(poly)
    for _ in range(n*6):
        x,y=rand(79,1460),rand(0,724)
        if inside.contains(Point(x,y)):
            trees.append((x,y,tree))
for t in trees:
    x,y=t[:2]
    if len(t)>2 and t[2]:
        g[pick(['#469e86','#55ac88','#529f83','#62b890'])].append(pine(x,y,rand(2.3,5.8)))
    else:
        r=rand(1.5,3.8)
        g[pick(['#88c987','#66b786','#77be85','#9aca70'])].append(f'M{num(x-r)},{num(y)}a{num(r)},{num(r)} 0 1,0 {num(r*2)},0a{num(r)},{num(r)} 0 1,0 -{num(r*2)},0Z')
grouped(g)
end()
group('waterways')
line(water.boundary.intersection(land),'#c4e5b9',8)
line(water.boundary.intersection(urban),'#fffff7',3.4)
shape(water.intersection(land).simplify(.35),'#81cfe1')
for x,y,d in [(968,32,27),(938,301,24),(995,566,40),(1002,704,33)]:
    shape(island(x,y,3.4,d*.41,12).intersection(main_water.buffer(-3)),'#b8dca5','#d7eccc',1.5)
line(river.intersection(land).simplify(.3),'#def4ed',.85,'stroke-dasharray="8 10"')
line(land.buffer(-7.7).boundary.intersection(urban.buffer(4.4)).difference(water),'#fffadd',2.6)
end()
# Streets, embankments, long-distance railway, dual carriageways.
group('roads')
for rds,w,c,edge in [(secondary,4,'#fffef6','#ddcbb6'),(major,6.3,'#ffe1a1','#e5af72')]:
    center=[r.intersection(land.buffer(-4).difference(airport)) for r in rds]
    for r in center: line(r.simplify(.5),edge,w+1.7)
    for r in center: line(r.simplify(.5),c,w)
    if w>5:
        for r in center:line(r.simplify(.5),'#fffcf2',.42,'stroke-dasharray="4 3"')
        # Painted pedestrian crossings at arterial junctions.
        crossings=[]
        limits=prep(inner.buffer(8))
        for r in rds:
            for other in secondary:
                p=r.intersection(other)
                if p.geom_type!='Point' or p.is_empty or not limits.contains(p):continue
                t=r.project(p)
                if min(t,r.length-t)<10:continue
                if any(p.distance(q)<22 for q in crossings):continue
                crossings.append(p)
                for side in [-1,1]:
                    pos=r.interpolate(t+side*7.5)
                    if water.distance(pos)<5:continue
                    xx,yy=pos.coords[0]
                    theta=degrees(atan2(yy-p.y,xx-p.x))
                    put(f'<g transform="translate({num(xx)} {num(yy)}) rotate({num(theta)})">')
                    for dy in [-2,-1,0,1,2]:
                        line(f'M-1.2,{dy}h2.4','#fffefa',.48)
                    end()
    for r in center:
        over=r.intersection(water.buffer(2.7)).difference(lakes.buffer(1))
        if over.is_empty:continue
        line(over,'#88a6ab',w+3)
        line(over,'#fffff0',w+1.7)
        line(over,c,w)
for road in [path([(4,470),(170,382),(338,362),(476,353),(629,390),(802,392),(962,354),(1178,348),(1270,365),(1479,389)],3),
 path([(342,-50),(284,165),(325,368),(417,533),(562,606),(743,615),(935,587),(1042,596),(1185,573),(1354,475)],3)]:
    d=road.intersection(land.buffer(-6)).difference(airport)
    line(d,'#fffdf1',8)
    line(d,'#dfa367',5.8)
    line(d,'#ffebb0',4.1)
    line(d,'#e5ad69',.75)
for road in [path([(30,482),(155,527),(207,567),(318,590),(388,573),(551,525),(658,539),(734,541),(809,525),(919,483),(1039,466),(1242,491),(1440,479),(1610,527)],3),
 path([(630,535),(596,514),(555,455),(484,375),(412,259),(388,112),(252,42),(203,-40)],3)]:
    d=road.intersection(land.buffer(-5)).intersection(box(114,-20,1361,1020))
    line(d,'#fffefa',6.4)
    line(d,'#687786',3.9)
    line(d,'#fef9ef',2.6,'stroke-dasharray="6 5"')
for x,y,a in [(671,539,1),(326,585,-6),(1120,478,6),(412,259,69)]:
    put(f'<g transform="translate({x} {y}) rotate({a})">')
    for i in range(-2,3):
        line(f'M-29,{i*3}h56','#6d7d8a',1.6)
    shape('M-17,-9h34v18h-34Z','#f9f5de','#7995a7',1.3)
    line('M-18,0h36','#a1b9c6',3)
    line('M-14,-5h28m-28,10h28','#6b8795',1.3,'stroke-dasharray="2 1"')
    line('M-20,-8v16m40,-16v16','#fffcf5',1.7)
    end()
end()
def field(x,y,angle):
    put(f'<g transform="translate({x} {y}) rotate({angle})">')
    shape('M-24,-15h48v30h-48Z','#f8ecc6','#fffcef',2)
    put('<rect x="-21" y="-10" rx="9" width="28" height="19" fill="#82c49e" stroke="#dd9176" stroke-width="3"/>')
    line('M-7,-6V6M-15,-6h16V6h-16ZM-15,-3h3V3h-3M1,-3h-3V3h3M-5,0a2,2 0 1,0 -4,0a2,2 0 1,0 4,0','#fffde7',.35)
    put('<rect x="-22" y="-11" rx="10" width="30" height="21" fill="none" stroke="#fff8d0" stroke-width=".28"/>')
    line('M11,-10h8v21H11M12,0h7','#cfb8aa',4.3)
    line('M11,-10h8v21H11M12,0h7','#fff5e8',2.3)
    line('M12,-10h7v20H12M12,0h7','#cabfb4',.4,'stroke-dasharray="1 .65"')
    for xi in range(-20,23,4):
        dot(xi,-13,1.3,'#7eaf6a')
        dot(xi,13,1.4,'#eab954' if x==449 else '#eeaba8')
    end()
for p in [(449,337,-12),(538,229,5),(1220,208,6),(1130,277,-2),(839,507,-10),(584,513,0),(1271,399,12)]:field(*p)
group('harbour')
for x in [684,723,770,805,842,875,923,965,1059,1098]:
    y=land.intersection(LineString([(x,699),(x,818)])).bounds[3]
    line(f'M{x},{int(y-3)}v-33','#fffcef',2.7)
    for i in range(8):
        dx,dy=x+rand(-1.5,1.5)+(-8 if i%2 else 2.5),y-5-int(i/2)*6
        rect=box(dx,dy-3,dx+6,dy)
        if land.contains(rect):
            shape(rect,pick(['#6496b4','#ec8977','#e8ad62','#ffffed','#97c3cb','#7a99b8']))
for a,b,c,d in [(622,785,706,807),(998,802,1091,796),(1124,772,1152,746),(782,834,868,835),(1277,671,1309,673)]:
    line(f'M{a},{b}L{c},{d}','#748f9b',3.8)
    line(f'M{a},{b}L{c},{d}','#fffee7',2.2)
    dot(c,d,2.6,'#e16657')
for x,y in [(571,762),(628,754),(1106,718),(1182,658),(1401,560),(319,645),(277,637),(1207,663),(218,604)]:
    for i in range(4):
        xx=x+i*5
        line(f'M{xx},{y}v23','#f7f9e9',1.35)
        for off in [8,13,19]:
            line(f'M{xx+2},{y+off}v-2.5','#fbfff7',1.7)
end()
group('airfield')
shape(airport,'#b6d2ae','#f9fff2',3)
for y in [332,424]:
    line(f'M1381,{y}h117','#829ca8',8)
    line(f'M1381,{y}h117','#fafaf2',.85,'stroke-dasharray="4 3"')
    for x in [1384,1493]:
        line(f'M{x},{y-2}v4m2,0v-4','#fffff4',1)
    off=1 if y==332 else -1
    line(f'M1381 {y}l9 {10*off}h99l9 {-10*off}M1414,{y}v{off*23}m48,0v{-off*23}','#eae9d6',3)
shape(box(1380,353,1485,401),'#d0dbe1','#f7f7ed',2)
line('M1390 376H1478M1420 364H1473M1437 389H1473','#8ea4b9',7)
line('M1390 376H1478M1420 364H1473M1437 389H1473','#f8fcff',4)
end()
# Passenger ferry itineraries and small calm-water concentric ripples.
for d in ['M921 788Q938 855 723 878T295 786L223 617','M975 779 Q999 901 1258 846T1568 710','M1238 673Q1139 720 1272 752T1524 784']:
    line(d,'#3a94af',1.6,'stroke-dasharray="5 7"')
for x,y in [(305,759),(1004,892),(1212,827),(1488,697),(518,816),(697,928),(124,661),(32,297),(852,942)]:
    line(f'M{x} {y}q4 3 8 0t8 0t8 0m-14 5q4 3 8 0t8 0','#d4f4ef',1.55)
put('</svg>')
out=Path(__file__).resolve().parents[1]/'site/assets/map.svg'
out.write_text('\n'.join(svg)+'\n',encoding='utf-8')
print('city blocks',sum(map(len,blocks.values())),'roofs',sum(map(len,roofs.values())),'bytes',out.stat().st_size)
