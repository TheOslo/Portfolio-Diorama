"""Smaller joinery, fittings, upholstery and fixtures authored at their real scale."""
from math import pi, sin, cos
from mathutils import Vector
from random import Random

def dress(place):
    navy, ink, honey, brass, cream = '#132f53','#273440','#da9e61','#dc9e46','#fff6e4'
    def part(finish,col,pos,size,rot=(0,0,0),shape="box",bevel=None,custom=None):
        place(section,finish,col,pos,size,rot,shape,bevel,custom)
    def rod(a,b,diameter,finish="Graphite",color=ink):
        a,b = Vector(a),Vector(b)
        rot = Vector((0,1,0)).rotation_difference(b-a).to_euler('ZYX')
        part(finish,color,(a+b)*.5,(diameter,(b-a).length,diameter),rot,"disc")

    section = 'Entry joinery'
    for sign in [-1,1]:
        # Two routed leaves, a dark gasket, knuckled hinges and cylindrical escutcheons.
        for side in [-1,1]:
            z = sign*(1.15+side*.079)
            for x in [-4.95,-4.15]:
                part('Lacquer','#ffd434',(x,1.3,z),(.043,2.23,.022))
            for y in [.2,1.31,2.40]:
                part('Lacquer','#ffce21',(-4.55,y,z),(.84,.046,.023))
            if side==1:
                part('Graphite',ink,(-4.915,1.194,z+sign*.028),(.065,.285,.053))
                rod((-4.91,1.245,z+sign*.09),(-4.70,1.245,z+sign*.09),.047)
            rod((-4.92,1.13,z),(-4.92,1.13,z+side*sign*.061),.047,"Brass",brass)
        part('Graphite',navy,(-4.102,1.32,sign*1.069),(.048,2.60,.026))
        for y in [.27,1.36,2.33]:
            rod((-4.118,y-.092,sign*1.054),(-4.118,y+.092,sign*1.054),.052)
            for offset in [-.072,.072]:
                rod((-4.118,y+offset-.012,sign*1.054),(-4.118,y+offset+.012,sign*1.054),.055,"Brass",brass)
        # Return boxed ends on the awning, and small recessed lights under the slats.
        part("Marine paint",navy,(-4.4,2.812,sign*1.339),(.96,.155,.04))
        part("Graphite",ink,(-4.5,2.746,sign*.76),(.145,.028,.145),shape="disc")
        part("Diffuser",cream,(-4.5,2.728,sign*.76),(.115,.012,.115),shape="disc")
        for x in [-4,.30,7.25]:
            z = sign*(2.25 if x>1 else 7.4)
            for y in [.10,3.28]:
                part("Marine paint",navy,(x,y,z),(.267,.165,.267))
                part("Graphite","#101e2a",(x,y,z+sign*.135),(.122,.071,.011),bevel=.005)
    for i in range(7):
        part('Oiled teak',honey,(-4.119-i*.11,2.748,0),(.102,.025,2.62))
    part('Nickel','#b5b8b9',(-4.035,.006,0),(.17,.019,2.1))
    for offset in [-.05,0,.05]:
        part('Graphite',ink,(-4.035+offset,.019,0),(.009,.007,2.07))
    # The junction is structural. Baseboards and the slat panel are mapped into the lining.
    section = 'Interior millwork'
    for side in [-1,1]:
        part('Marine paint',navy,(.3,1.58,side*2.163),(.245,3.16,.178))
    part('Marine paint',navy,(.3,3.035,0),(.25,.30,4.36))
    # Framed privacy screens on the east edge. Both garden exits stay fully open.
    section = 'Terraces'
    for side in [-1,1]:
        for j in range(23):
            part('Oiled teak',['#c6844a','#e2af73','#d99961'][j%3],(7.20,.769,side*(2.39+j*.148)),
                 (.065,1.53,.126),bevel=.009)
        part('Oak','#efbd80',(7.20,1.548,side*4),(.141,.075,3.5))
        for x in [4.09,5.36]:
            for j in range(5):
                part('Oiled teak',honey,(x,.54+.126*j,side*(2.77-.016*j)),(.99,.083,.054))
            for dx in [-.435,.435]:
                part('Oiled teak','#b97a40',(x+dx,.74,side*2.78),(.063,.84,.084),(-.15*side,0,0))
        for x in [4.89,5.09]:
            part('Porcelain',cream,(x,.541,4.075*side),(.135,.165,.135),shape="pot")
            part('Earth','#663e2c',(x,.619,4.075*side),(.113,.009,.113),shape="disc")

    section = 'Kitchen fixtures'
    # Curved gooseneck faucet with a separate lever and aerator.
    rod((-2.89,.972,-7.11),(-2.89,1.275,-7.11),.044)
    for i in range(12):
        def neck(j):
            t = j*pi/12
            return (-2.89,1.275+.126*sin(t),-6.984-.126*cos(t))
        rod(neck(i),neck(i+1),.045)
    rod(neck(12),(-2.89,1.216,-6.858),.054,"Nickel","#bfc6c5")
    rod((-2.85,.97,-7.11),(-2.76,1.1,-7.11),.024)
    for i in [-1,1]:
        rod((-1.45+i*.145,1.19,-6.85),(-1.45+i*.25,1.19,-6.85),.045)
    part("Diffuser",cream,(-2.32,2.057,-3.79),(.565,.024,.565),shape="disc")
    part("Brass",brass,(-2.32,2.365,-3.79),(.133,.075,.133),shape="disc")
    part("Graphite",ink,(-2.32,3.144,-3.79),(.203,.068,.203),shape="disc")
    for i in range(3):
        for j in range(2):
            part("Limewash",['#f3ebd9','#fbf4e6'][j],(-2.35+.592*i,1.137+.34*j,-7.271),
                 (.583,.332,.03),bevel=.009)
    for i in [-1,1]:
        for j in [-1,1]:
            x,z = -2.32+.32*i,-3.79+.55*j
            part('Weave','#f3ddaf',(x,.897,z),(.53,.006,.66))
            part('Nickel','#d0d5d4',(x,.909,z+.243*i),(.25,.01,.018),bevel=.004)
            part('Nickel','#d0d5d4',(x+i*.102,.909,z+.243*i),(.092,.011,.028),bevel=.005)
            part('Nickel','#d0d5d4',(x-i*.123,.909,z+.243*i),(.083,.015,.054),shape='disc')
            part('Porcelain',cream,(x-i*.164,.97,z-.241*i),(.122,.144,.122),shape='pot')
        part('Oiled teak',honey,(-2.32+.504*i,.721,-3.79),(.058,.139,2.035))
        part('Oiled teak',honey,(-2.32,.721,-3.79+i*1.012),(1.034,.139,.058))
    part("Graphite",ink,(-.26,1.426,-6.29),(.833,.018,.142))
    part("Nickel","#cdc7b9",(-.024,1.962,-6.20),(.183,.061,.014))

    section = 'Soft furnishings'
    for z in [-1.74,-1.49,-1.24,-.99,-.74]:
        part("Cotton","#ff9439",(4.19,.734,z),(1.313,.013,.012))
    for i in range(5):
        part("Oak","#e4b179",(5.643,.715,-1.845+.30*i),(.041,.506,.266),bevel=.016)
    part('Cotton','#e7a82e',(-2.20,.808,3.012),(.414,.43,.197),(-.28,-.18,-.14),'soft')
    # Woven throw follows the curved back, rolls over the crest and hangs into the seat.
    # Use a continuous pleated surface with an uneven hem, two woven bands and twisted fringe.
    profile = [( .39,2.387),(.415,2.39),(.435,2.39),(.462,2.394),(.495,2.396),
               (.51,2.398),(.63,2.402),(.82,2.411),(.96,2.414),(1.037,2.426),
               (1.086,2.46),(1.111,2.51),(1.12,2.613),(1.123,2.73),(1.114,2.842),
               (1.08,2.907),(1.02,2.936),(.926,2.941),(.78,2.93),(.672,2.953),(.648,3.035)]
    def thread(i,j):
        t=i/36
        y,z=profile[j]
        if 9<=j<=15:
            y += .036
        if 7<=j<=10:
            z -= .015
        drape=max(0,1-j/10)
        fold=.014*sin(23*t+.16*j)+.008*cos(43*t-.18*j)+.005*sin(9*t)
        return Vector((-2.427+.577*t+.053*drape, y+.041*(t-.5)*drape+.012*cos(11*t)*drape
                       +fold*(1-drape), z+fold*(.65+drape)))
    for j in range(len(profile)-1):
        vs = [thread(i,k) for k in (j,j+1) for i in range(37)]
        faces = [(i,i+37,i+38,i+1) for i in range(36)]
        col = '#ffe09c' if j in (1,4) else '#ed601c' if j==0 else '#ff821c'
        part('Throw',col,(0,0,0),(1,1,1),custom=(vs,faces))
    for i in range(1,36,2):
        a=thread(i,0)
        end=a+Vector((.014*sin(3*i),-.074-.019*cos(i),-.012*sin(i)))
        rod(a,end,.011,"Cotton","#ffc571")
        rod(a+Vector((.008,0,0)),end+Vector((.012,.007,0)),.008,"Cotton","#ff9536")
    section = 'Desk'
    for a in [i*pi/3 for i in range(6)]:
        x,z = 5.84+.313*cos(a),.73-.313*sin(a)
        part('Graphite',ink,(x,.056,z),(.109,.063,.109),(pi/2,a,0),'disc')
    for i in range(4):
        for j in range(12):
            part("Graphite","#65707a",(6.37+i*.049,.904,.223+j*.057),(.041,.02,.049),bevel=.005)
    part("Enamel","#efe9da",(6.458,.915,1.065),(.157,.065,.104),shape='soft')
    for i in range(3):
        for j in range(4+i):
            part('Leaf',['#739f26','#8db634','#597f26'][(j+i)%3],
                 (6.764-.027*sin(j),2.428-j*.099,1.38+i*.092),(.172,.192,.132),
                 (.21*j,.67*j,.6*i),'rock')

    # Open tufts, with denser growth along the verge. One mesh batch for the blades.
    section = 'Groundcover'
    random = Random(44)
    for i in range(2750):
        x,z = random.uniform(-9.93,9.93),random.uniform(-9.93,9.93)
        if (x> -4.12 and x<.45 and abs(z)<7.56) or (.12<x<7.35 and abs(z)<5.81):
            continue
        if (x<0 and abs(z)<.82) or (1.03<x<3.21 and abs(z)>5.5):
            continue
        green = random.choice(['#70a92a','#89bc35','#9fc939','#a7ca3c','#76a72e'])
        for j in range(4):
            h=random.uniform(.03,.097)
            dx=random.uniform(-.048,.048)
            dz=random.uniform(-.05,.05)
            w=random.uniform(.008,.025)
            v=[Vector((dx-w,0,dz)),Vector((dx+w,0,dz)),Vector((dx*1.6,h,dz+.035))]
            part('Grass',green,(x,-.143,z),(.10,h,.10),(0,j*2.44,0),custom=(v,[(0,1,2)]))
    # A low fox-tail border softens the steel plinth below the windows.
    for side in (-1,1):
        for i in range(7):
            x = -4.43-random.random()*.21
            z = (2.61+i*.45)*side
            for j in range(6):
                h=random.uniform(.21,.49)
                part('Leaf',random.choice(['#99c927','#72ab21','#afcf29']),(x,-.139,z),
                     (.19,h,.49),(0,2.4*j,0),'leaf')


