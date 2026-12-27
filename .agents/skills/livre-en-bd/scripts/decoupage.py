"""Découpages de 1000 × 1600. Les zones de lecture suivent le dessin choisi."""
from catalogue import require
from planches import rectangle, intersects


def split(box, sizes, axis, gap):
    """Répartir l’espace sans rogner les gouttières ni accumuler les arrondis."""
    x,y,w,h = box
    free = (w if axis == 0 else h) - gap*(len(sizes)-1)
    start, passed = 0, 0
    for i, size in enumerate(sizes):
        passed += size
        end = round(free*passed/sum(sizes))
        offset = start + i*gap
        yield [x+offset,y,end-start,h] if axis == 0 else [x,y+offset,w,end-start]
        start = end


def layout(page, code):
    panels = page["cases"]
    n = len(panels)
    custom = page.get("decoupages",{}).get(str(code))
    if custom is not None:
        require(len(custom)==n, f"découpage {code} incomplet")
        result = custom
    elif code == 1 or n == 1 or page.get("fixe") or any(c.get("insert") for c in panels):
        result = [c["cadre"] for c in panels]
    else:
        # Familles de lignes, colonnes, grand cadre de tête et alternances.
        axis = 0 if code in (3,6,9,12,15,18,20) else 1
        pattern = {
            2:[1,2], 3:[1,2], 4:[2,1], 5:[1,1,2], 6:[2,1],
            7:[2,2], 8:[1,2,1], 9:[2,2], 10:[3,1], 11:[2,1,2],
            12:[1,3], 13:[1,2], 14:[2,1,1], 15:[1,2,1], 16:[1,1,1],
            17:[2,2,1], 18:[2,1,2], 19:[1,3,1], 20:[3,1,2]
        }[code]
        if n == 2:
            axis = code%2
            pattern = [1,1]
        groups = []
        while sum(groups)<n:
            groups.append(min(n-sum(groups),pattern[len(groups)%len(pattern)]))
        margin = 10 + (code*3)%14
        gap = 9+code%8
        outer = [margin,margin,1000-2*margin,1600-2*margin]
        weights = [1+((code*7+i*11)%10)/13 for i in range(len(groups))]
        if n==2:
            weights = [1+(code//2)*.07,1.58-(code//2)*.06]
        result = []
        for i,(strip,num) in enumerate(zip(split(outer,weights,axis,gap),groups)):
            inner = [1+((code+i*4+j*7)%7)/11 for j in range(num)]
            result.extend(split(strip,inner,1-axis,gap))
    seen=[]
    for panel,box in zip(panels,result):
        edges=rectangle(box)
        require(not intersects(edges,seen) or panel.get("insert"),
                f"découpage {code} avec superposition non déclarée")
        seen.append(edges)
    return result


def normalized(point, frame):
    x,y,w,h=frame
    a,b=point
    require(x<=a<=x+w and y<=b<=y+h, "repère visuel hors case")
    return [round((a-x)/w,6), round((b-y)/h,6)]


def marks(panel):
    box = panel["cadre"]
    result = {}
    for key in ("traits","objets"):
        result[key]=[normalized(v[:2],box)+normalized(v[2:],box) for v in panel.get(key,[])]
    result["signes"]=[]
    for x,y,symbol in panel.get("signes",[]):
        require(symbol in ("!","?","?!","…","éclair","sueur","surprise"), "signe non reconnu")
        result["signes"].append(normalized([x,y],box)+[symbol])
    return result
