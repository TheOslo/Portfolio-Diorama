"""Generate light-map charts before the modelling pass subdivides the large faces."""
from math import ceil
from mathutils import Vector

SIZE = 1024
GUTTER = 5
LOCAL = {'Enamel', 'Graphite', 'Nickel', 'Lacquer', 'Porcelain'}

def receiver(group, finish, vs, n):
    if len(vs)!=4:
        return False
    p = sum(vs, Vector())/4
    if group == 'House' and max(v.y for v in vs)>1.0 and -4.01 < p.x < .31:
        if finish=='Limewash':
            # Take only the face looking into the room, not its hidden reverse.
            return (n.y<-.99 and p.y>7) or (abs(n.x)>.99 and (p.x+1.85)*n.x<0)
        if finish=='Marine paint':
            return 3.17 < p.z < 3.25 and n.z<-.99
        if finish=='Oak':
            return abs(p.z)<.002 and n.z>.99
    if group not in ('Kitchen','Kitchen fixtures'):
        return False
    # Only fixed, planar parts. Curved crockery, plants and metalwork stay view-lit.
    return finish in ('Oak','Oiled teak','Lacquer','Cotton','Limewash','Enamel','Weave','Paper')

def charts(batches):
    patches = []
    for (group,finish),faces in batches.items():
        for vs,n,*_ in faces:
            if not receiver(group,finish,vs,n):
                continue
            lengths = [(vs[i]-vs[0]).length for i in (1,3)]
            if min(lengths)<.032 or max(lengths)<.16:
                continue
            patches.append((vs,*lengths))
    patches.sort(key=lambda p:-min(p[1:]))
    for density in range(86,31,-2):
        x=y=GUTTER
        line=0
        result={}
        for vs,a,b in patches:
            w,h=[max(4,ceil(v*density)) for v in (max(a,b),min(a,b))]
            if x+w+GUTTER>SIZE:
                x,y,line=GUTTER,y+line+2*GUTTER,0
            if y+h+GUTTER>SIZE or x+w+GUTTER>SIZE:
                break
            rect=[(x,y),(x+w,y),(x+w,y+h),(x,y+h)]
            if b>a:
                rect=[rect[i] for i in (0,3,2,1)]
            result[id(vs)]=[Vector((u/SIZE,v/SIZE)) for u,v in rect]
            x+=w+GUTTER*2
            line=max(line,h)
        else:
            print('Kitchen atlas:',len(result),'charts at',density,'texels/metre',flush=True)
            return result
    raise RuntimeError('Kitchen light charts exceed the available texture')
