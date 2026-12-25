"""Sân trường đi lại được trước phòng lab: cỏ, lối lát gạch, cây, ghế đá, cột đèn, hàng rào.

Gộp thành một mesh `campus_static`, nướng ánh sáng vào lightmap riêng (không làm loãng lightmap phòng).
Vị trí khối có va chạm lấy từ src/world/campusLayout.ts.
"""

import math

import lab_props as props
from lab_mesh import MeshBuilder, color

TILE = 0.62
STEP = 0.7


def _tile_tones():
    return (color('#ddd3bd'), color('#cfc3a8'), color('#e6dcc7'))


def _grass_tones(P):
    return (color('#8cc084'), color('#83b97b'), color('#94c68b'))


def yard_ground(b, c, P):
    """Cỏ chia ô 1m lệch tông nhẹ, lối đi là gạch lát có khe hở thấy cỏ."""
    yard = c['yard']
    rnd = props.rand(17)
    grass = _grass_tones(P)
    x = yard['minX'] - 0.5
    while x < yard['maxX'] + 0.5:
        z = yard['minZ']
        while z < yard['maxZ'] + 0.5:
            b.box((1.0, 0.001, 1.0), (x + 0.5, 0.0, z + 0.5), grass[int(rnd() * 3) % 3], skip=props.TOP_ONLY)
            z += 1.0
        x += 1.0

    tiles = set()

    def add_rect(x0, x1, z0, z1):
        cols = max(1, round((x1 - x0) / STEP))
        rows = max(1, round((z1 - z0) / STEP))
        for i in range(cols):
            for j in range(rows):
                tiles.add((round(x0 + STEP * (i + 0.5), 3), round(z0 + STEP * (j + 0.5), 3)))

    start = yard['minZ']
    add_rect(-1.4, 1.4, start, yard['maxZ'])  # lối chính từ cửa ra
    add_rect(-3.5, 3.5, start, start + 2.1)  # sân lát trước cửa
    for bench in c['benches']:  # nhánh tới ghế đá
        add_rect(1.4, bench['x'] - 0.45, bench['z'] - 0.7, bench['z'] + 0.7)
    tree = c['tree']
    add_rect(tree['x'] + 1.6, -1.4, tree['z'] - 0.7, tree['z'] + 0.7)  # nhánh tới gốc cây

    tones = _tile_tones()
    for i, (tx, tz) in enumerate(sorted(tiles)):
        b.box((TILE, 0.03, TILE), (tx, 0.015, tz), tones[i % 3], skip=('ny',))

    # Vòng gạch quanh gốc cây
    for k in range(14):
        a = 2 * math.pi * k / 14
        b.box((0.5, 0.03, 0.34), (tree['x'] + math.cos(a) * 1.25, 0.015, tree['z'] + math.sin(a) * 1.25), tones[k % 3], rot_y=-a + math.pi / 2, skip=('ny',))


def big_tree(b, block, P):
    x, _, z = block['position']
    wood = P['wood_dark']
    b.cylinder(0.26, 0.36, 3.4, 7, (x, 1.7, z), wood)
    b.box((0.16, 1.3, 0.16), (x + 0.5, 3.0, z), wood, rot_z=-0.7)
    b.box((0.16, 1.2, 0.16), (x - 0.45, 3.1, z + 0.2), wood, rot_z=0.65)
    greens = (P['hedge'], color('#4fae62'), color('#378a4c'), color('#5cba6c'))
    crown = ((0, 4.4, 0, 1.9), (1.4, 4.0, 0.4, 1.4), (-1.3, 4.1, -0.5, 1.5), (0.3, 5.3, -0.2, 1.4), (-0.4, 3.8, 1.3, 1.3), (0.6, 3.9, -1.4, 1.3), (-1.0, 4.9, 0.8, 1.1))
    for i, (dx, y, dz, r) in enumerate(crown):
        b.blob(r, (x + dx, y, z + dz), greens[i % 4], squash=0.85)


def small_tree(b, block, P):
    x, _, z = block['position']
    b.cylinder(0.13, 0.18, 2.2, 6, (x, 1.1, z), P['wood_dark'])
    greens = (P['hedge'], color('#4fae62'), color('#378a4c'))
    for i, (dx, y, dz) in enumerate(((0, 2.5, 0), (0.45, 2.2, 0.2), (-0.35, 2.3, -0.3))):
        b.blob(0.75, (x + dx, y, z + dz), greens[i], squash=0.9)


def bench(b, block, P):
    """Ghế đá dọc trục z, mặt ghế gỗ, lưng tựa phía +x (người ngồi nhìn về lối đi)."""
    x, _, z = block['position']
    stone, wood = color('#a9b4b2'), P['wood']
    for dz in (-0.6, 0.6):
        b.box((0.45, 0.4, 0.18), (x, 0.2, z + dz), stone, skip=('ny',))
    for dx in (-0.16, 0.0, 0.16):
        b.box((0.14, 0.05, 1.6), (x + dx, 0.43, z), wood)
    b.box((0.06, 0.34, 1.6), (x + 0.25, 0.66, z), wood)
    for dz in (-0.6, 0.6):
        b.box((0.06, 0.3, 0.06), (x + 0.25, 0.5, z + dz), stone)


def lamp_post(b, block, P):
    x, _, z = block['position']
    b.cylinder(0.06, 0.07, 3.0, 6, (x, 1.5, z), P['ink'])
    b.box((0.28, 0.26, 0.28), (x, 3.13, z), P['cream'])
    b.box((0.38, 0.06, 0.38), (x, 3.29, z), P['coral'])


def study_mat(b, mat, P):
    """Tấm thảm kẻ ô dưới gốc cây, có chồng sách và cặp để cạnh."""
    cols, rows = 4, 3
    w, d = mat['width'] / cols, mat['depth'] / rows
    for i in range(cols):
        for j in range(rows):
            tone = P['cream'] if (i + j) % 2 == 0 else color('#7fc8bd')
            cx = mat['x'] - mat['width'] / 2 + w * (i + 0.5)
            cz = mat['z'] - mat['depth'] / 2 + d * (j + 0.5)
            b.box((w, 0.001, d), (cx, 0.012, cz), tone, skip=props.TOP_ONLY)
    # Góc thảm phía sau, xa chỗ các bạn ngồi
    corner_x, corner_z = mat['x'] - mat['width'] / 2 + 0.5, mat['z'] + mat['depth'] / 2 - 0.22
    for k, tone in enumerate(('coral', 'teal', 'sun')):
        b.box((0.24, 0.04, 0.17), (corner_x, 0.035 + k * 0.04, corner_z), P[tone], rot_y=k * 0.25, skip=('ny',))
    b.box((0.3, 0.34, 0.14), (corner_x - 0.3, 0.18, corner_z - 0.05), P['deep'], rot_y=0.3, skip=('ny',))


def build_campus_static(layout, P):
    c = layout['campus']
    ids = set(c['blockIds'])
    b = MeshBuilder()
    yard_ground(b, c, P)
    for block in layout['blocks']:
        bid = block['id']
        if bid not in ids or bid in ('yard_ground', 'study_mat'):
            continue
        if bid.startswith('hedge'):
            props.hedge(b, block, P)
        elif bid == 'tree_big':
            big_tree(b, block, P)
        elif bid.startswith('tree_small'):
            small_tree(b, block, P)
        elif bid.startswith('bench'):
            bench(b, block, P)
        elif bid.startswith('lamp_post'):
            lamp_post(b, block, P)
        elif bid.startswith('patio_plant'):
            props.plant(b, block, P)
        else:
            raise ValueError(f'Chưa có kiểu vẽ cho khối sân "{bid}" trong lab_campus.py')
    study_mat(b, c['mat'], P)
    return b.to_object('campus_static')
