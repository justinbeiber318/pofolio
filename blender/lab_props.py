"""Chi tiết trang trí low-poly. Không có va chạm, nằm gọn trong các khối của layout.

Chỉ là đồ trang trí phòng lab chung chung (hộp, sách, cây, tranh trừu tượng).
Không dựng robot hay linh kiện cụ thể: robot chỉ dựng khi có ảnh thật của Huy (M3).
"""

import math

from mathutils import Vector

from lab_mesh import color

TOP_ONLY = ('px', 'nx', 'ny', 'pz', 'nz')


def rand(seed):
    """Số giả ngẫu nhiên cố định, để lần dựng nào cũng ra cùng một phòng."""
    state = [seed]

    def nxt():
        state[0] = (state[0] * 16807) % 2147483647
        return state[0] / 2147483647

    return nxt


def _room(layout):
    room = layout['room']
    return room['width'] / 2, room['depth'] / 2, room['height'], room['wall']


# ---- sàn, tường ---------------------------------------------------------
def floor_planks(b, layout, P):
    W, D, _, T = _room(layout)
    count = 20
    width = (2 * W + T) / count
    tones = [P['floor_a'], P['floor_b'], P['floor_c']]
    for i in range(count):
        x = -W - T / 2 + width * (i + 0.5)
        z = -D - T / 2 - (i % 3) * 0.8
        k = 0
        while z < D + T / 2:
            length = 2.4
            z0, z1 = max(z, -D - T / 2), min(z + length, D + T / 2)
            if z1 - z0 > 0.01:
                b.box((width, 0.001, z1 - z0), (x, 0.0, (z0 + z1) / 2), tones[(i + k) % 3], skip=TOP_ONLY)
            z += length
            k += 1


def wainscot(b, layout, P):
    """Dải ốp chân tường màu teal cao 1m và nẹp kem phía trên."""
    W, D, _, T = _room(layout)
    door_half = layout['door']['width'] / 2
    inner = W - T / 2
    band, trim = P['teal'], P['cream']
    # Tường sau
    b.box((2 * inner, 1.0, 0.03), (0, 0.5, -D + T / 2 + 0.015), band, skip=('nz', 'ny'))
    b.box((2 * inner, 0.05, 0.05), (0, 1.02, -D + T / 2 + 0.025), trim, skip=('nz',))
    # Tường phải
    b.box((0.03, 1.0, 2 * (D - T / 2)), (inner - 0.015, 0.5, 0), band, skip=('px', 'ny'))
    b.box((0.05, 0.05, 2 * (D - T / 2)), (inner - 0.025, 1.02, 0), trim, skip=('px',))
    # Tường trước, hai bên cửa
    seg = inner - door_half
    for side in (-1, 1):
        cx = side * (door_half + seg / 2)
        b.box((seg, 1.0, 0.03), (cx, 0.5, D - T / 2 - 0.015), band, skip=('pz', 'ny'))
        b.box((seg, 0.05, 0.05), (cx, 1.02, D - T / 2 - 0.025), trim, skip=('pz',))


def window_frames(b, layout, P):
    W, _, _, _ = _room(layout)
    for z0, z1 in ((-4.75, -1.95), (-1.45, 1.45), (1.95, 4.75)):
        zc, length = (z0 + z1) / 2, z1 - z0
        b.box((0.34, 0.06, length + 0.1), (-W + 0.07, 1.13, zc), P['cream'], skip=('ny',))
        b.box((0.06, 2.1, 0.06), (-W, 2.15, zc), P['cream'], skip=('py', 'ny'))
        b.box((0.06, 0.06, length), (-W, 2.55, zc), P['cream'])


def rug(b, layout, P):
    r = layout['rug']
    b.flat_disc(r['radius'], 48, (r['x'], 0.004, r['z']), P['deep'])
    b.flat_disc(r['inner'], 48, (r['x'], 0.008, r['z']), color('#4fb3a5'))


# ---- đồ vật -------------------------------------------------------------
def box_stack(b, block, P):
    x, _, z = block['position']
    for i, tone in enumerate(('sun', 'coral', 'cream')):
        b.box((0.8, 0.6, 0.55), (x, 0.3 + i * 0.6, z + i * 0.04), P[tone], rot_y=i * 0.15, skip=('ny',))


def plant(b, block, P):
    x, _, z = block['position']
    b.cylinder(0.32, 0.24, 0.5, 8, (x, 0.25, z), P['coral'])
    greens = (P['hedge'], color('#4fae62'), color('#378a4c'))
    for i in range(6):
        a = i * 1.3
        b.blob(0.3, (x + math.cos(a) * 0.2, 0.75 + i * 0.12, z + math.sin(a) * 0.2), greens[i % 3])


def hedge(b, block, P):
    (sx, sy, sz), (x, y, z) = block['size'], block['position']
    b.box(block['size'], block['position'], P['hedge'], skip=('ny',))
    along_x = sx > sz
    length = sx if along_x else sz
    count = max(2, int(length / 0.8))
    rnd = rand(int(abs(x * 13 + z * 7)) + 3)
    tones = (P['hedge'], color('#4fae62'), color('#378a4c'))
    for i in range(count):
        t = -length / 2 + length * (i + 0.5) / count
        px, pz = (x + t, z) if along_x else (x, z + t)
        b.blob(0.36 + rnd() * 0.08, (px, y + sy / 2, pz), tones[i % 3], squash=0.7)


def cabinet(b, block, P):
    """Tủ thấp sát tường phải, mặt quay vào phòng (-x): ngăn kéo nhiều màu, đồ để trên mặt tủ."""
    (sx, sy, sz), (x, y, z) = block['size'], block['position']
    front = x - sx / 2
    b.box((sx - 0.04, sy - 0.06, sz), (x + 0.02, y - 0.03, z), P['cream'], skip=('px', 'ny'))
    b.box((sx + 0.04, 0.05, sz + 0.06), (x, sy - 0.025, z), P['table_top'], skip=('px',))
    tones = ('teal', 'sun', 'coral', 'deep')
    cols = 4
    for c in range(cols):
        for r in range(2):
            zc = z - sz / 2 + sz * (c + 0.5) / cols
            yc = 0.2 + r * 0.38
            b.box((0.03, 0.32, sz / cols - 0.06), (front - 0.01, yc + 0.06, zc), P[tones[(c + r) % 4]], skip=('px',))
            b.box((0.03, 0.03, 0.14), (front - 0.035, yc + 0.16, zc), P['ink'], skip=('px',))
    top = sy
    # Khay, chồng sách nằm, chậu cây nhỏ
    for i, tone in enumerate(('coral', 'cream', 'teal')):
        b.box((0.3, 0.05, 0.22), (x, top + 0.025 + i * 0.05, z - 0.9), P[tone], rot_y=i * 0.2, skip=('ny',))
    b.box((0.36, 0.16, 0.26), (x, top + 0.08, z + 0.05), P['deep'], skip=('ny',))
    b.cylinder(0.11, 0.09, 0.18, 8, (x, top + 0.09, z + 1.0), P['coral'])
    for i in range(4):
        a = i * 1.6
        b.blob(0.13, (x + math.cos(a) * 0.06, top + 0.28 + i * 0.05, z + 1.0 + math.sin(a) * 0.06), color('#4fae62') if i % 2 else P['hedge'])


def bookcase(b, block, P):
    """Kệ sách sát tường trước, mặt quay vào phòng (-z)."""
    (sx, sy, sz), (x, y, z) = block['size'], block['position']
    frame = P['deep']
    b.box((sx, sy, 0.03), (x, y, z + sz / 2 - 0.015), P['teal'], skip=('pz',))
    for side in (-1, 1):
        b.box((0.05, sy, sz), (x + side * (sx / 2 - 0.025), y, z), frame, skip=('pz', 'ny'))
    rnd = rand(29)
    tones = ('coral', 'cream', 'sun', 'teal', 'ink')
    shelves = 4
    for i in range(shelves + 1):
        sy0 = 0.04 + i * (sy - 0.08) / shelves
        b.box((sx - 0.1, 0.04, sz - 0.03), (x, sy0, z - 0.015), frame, skip=('pz',))
        if i == shelves:
            break
        # Sách đứng, có chỗ để hộp
        cx = x - sx / 2 + 0.1
        end = x + sx / 2 - 0.1
        k = 0
        while cx < end - 0.06:
            if rnd() < 0.12:
                w = 0.3
                if cx + w > end:
                    break
                b.box((w, 0.2, sz - 0.12), (cx + w / 2, sy0 + 0.12, z - 0.03), P[tones[(i + k) % 4]], skip=('pz', 'ny'))
            else:
                w = 0.05 + rnd() * 0.04
                h = 0.24 + rnd() * 0.12
                b.box((w, h, sz - 0.14), (cx + w / 2, sy0 + 0.02 + h / 2, z - 0.03), P[tones[k % 5]], skip=('pz', 'ny'))
            cx += w + 0.006
            k += 1


def coat_rack(b, block, P):
    """Thanh móc trên tường trước và hai áo blouse trắng treo."""
    (sx, _, sz), (x, _, z) = block['size'], block['position']
    wall = z + sz / 2
    b.box((sx, 0.12, 0.03), (x, 1.82, wall - 0.015), P['table_top'], skip=('pz',))
    for i in range(3):
        b.box((0.04, 0.04, 0.1), (x - 0.4 + i * 0.4, 1.8, wall - 0.08), P['ink'])
    for i, dx in enumerate((-0.4, 0.0)):
        cx = x + dx
        # Vai, thân áo xòe nhẹ, cổ áo và hai tay áo buông
        b.box((0.4, 0.1, 0.12), (cx, 1.72, wall - 0.11), P['cream'], skip=('pz',))
        b.box((0.38, 0.72, 0.1), (cx, 1.3, wall - 0.12), P['cream'], rot_z=0.02 * (1 - 2 * i), skip=('pz',))
        b.box((0.16, 0.12, 0.02), (cx, 1.68, wall - 0.175), color('#e6dcc7'), skip=('pz',))
        for side in (-1, 1):
            b.box((0.08, 0.6, 0.08), (cx + side * 0.22, 1.36, wall - 0.12), P['cream'], rot_z=side * 0.06, skip=('pz',))
        b.box((0.08, 0.06, 0.01), (cx - 0.1, 1.45, wall - 0.175), P['sun'] if i == 0 else P['teal'])
    # Túi vải treo ở móc thứ ba
    b.box((0.26, 0.32, 0.08), (x + 0.4, 1.5, wall - 0.1), P['coral'], skip=('pz',))
    b.box((0.03, 0.3, 0.02), (x + 0.4, 1.7, wall - 0.12), P['coral'], rot_z=0.0)


def stool(b, block, P):
    (sx, sy, _), (x, _, z) = block['size'], block['position']
    # Mặt ghế màu tối: màu vàng ló sau bàn trông như bệ trưng bày trống lúc xem robot
    b.cylinder(sx / 2, sx / 2, 0.06, 12, (x, sy - 0.03, z), P['deep'])
    for i in range(4):
        a = math.pi / 4 + i * math.pi / 2
        b.box((0.04, sy - 0.06, 0.04), (x + math.cos(a) * 0.14, (sy - 0.06) / 2, z + math.sin(a) * 0.14), P['ink'], skip=('ny',))
    b.box((0.3, 0.03, 0.03), (x, 0.2, z), P['ink'])
    b.box((0.03, 0.03, 0.3), (x, 0.2, z), P['ink'])


def door_header(b, layout, P):
    """Tấm ốp phía trên cửa và đồng hồ treo tường (không có số). Che mối nối lightmap giữa tường và khối trên cửa."""
    _, D, H, T = _room(layout)
    wall = D - T / 2
    top = H - 0.01
    bottom = layout['door']['height'] + 0.12
    b.box((3.4, top - bottom, 0.03), (0, (top + bottom) / 2, wall - 0.015), P['cream'], skip=('pz',))
    b.box((3.4, 0.05, 0.05), (0, bottom, wall - 0.025), P['teal'], skip=('pz',))
    cy = (top + bottom) / 2
    face_z = wall - 0.06
    ring = [Vector((0.3 * math.cos(2 * math.pi * i / 20), cy + 0.3 * math.sin(2 * math.pi * i / 20), face_z)) for i in range(20)]
    b._face(ring, P['ink'], Vector((0, 0, -1)))
    dial = [Vector((0.25 * math.cos(2 * math.pi * i / 20), cy + 0.25 * math.sin(2 * math.pi * i / 20), face_z - 0.005)) for i in range(20)]
    b._face(dial, color('#fffaf0'), Vector((0, 0, -1)))
    for i in range(12):
        a = 2 * math.pi * i / 12
        b.box((0.02, 0.05 if i % 3 else 0.07, 0.006), (0.21 * math.sin(a), cy + 0.21 * math.cos(a), face_z - 0.01), P['ink'], rot_z=-a)
    b.box((0.025, 0.15, 0.006), (0.05, cy + 0.05, face_z - 0.015), P['ink'], rot_z=-0.8)
    b.box((0.018, 0.2, 0.006), (-0.07, cy + 0.07, face_z - 0.02), P['ink'], rot_z=0.8)
    b.box((0.012, 0.19, 0.006), (0.0, cy - 0.09, face_z - 0.025), P['coral'], rot_z=0.0)


def sill_plants(b, layout, P):
    """Chậu cây nhỏ trên bậu cửa sổ tường trái."""
    W, _, _, _ = _room(layout)
    x = -W + 0.15
    greens = (P['hedge'], color('#4fae62'), color('#378a4c'))
    for i, zc in enumerate((-2.6, 0.5, 2.6, 4.0)):
        b.cylinder(0.08, 0.065, 0.13, 8, (x, 1.225, zc), P['coral'] if i % 2 else P['cream'])
        for k in range(3):
            a = k * 2.1 + i
            b.blob(0.075, (x + math.cos(a) * 0.04, 1.36 + k * 0.04, zc + math.sin(a) * 0.04), greens[(i + k) % 3])


def table_props(b, layout, P):
    """Ba bệ trưng bày robot (vị trí từ ROBOT_SPOTS trong layout.ts) và vài đồ để sát mép sau bàn."""
    t = layout['table']
    x, z, top = t['x'], t['z'], t['height']
    plate = layout['plate']
    for spot in layout['robotSpots']:
        b.cylinder(plate['radius'], plate['radius'] + 0.02, plate['height'] - 0.01, 16, (spot['x'], top + (plate['height'] - 0.01) / 2, spot['z']), P['ink'])
        b.cylinder(plate['radius'] - 0.05, plate['radius'] - 0.05, 0.012, 16, (spot['x'], top + plate['height'] - 0.004, spot['z']), P['sun'])
    back = z - t['depth'] / 2 + 0.2
    # Khay đựng đồ xếp chồng ở góc sau bên trái
    for i, tone in enumerate(('coral', 'teal', 'sun')):
        b.box((0.4, 0.06, 0.26), (x - 1.25, top + 0.03 + i * 0.06, back), P[tone], rot_y=i * 0.15, skip=('ny',))
    # Hộp dụng cụ có quai ở góc sau bên phải
    b.box((0.34, 0.16, 0.2), (x + 1.22, top + 0.08, back), P['coral'], skip=('ny',))
    b.box((0.18, 0.04, 0.04), (x + 1.22, top + 0.19, back), P['ink'])


def pegboard_tools(b, P):
    tones = ('coral', 'teal', 'sun', 'deep')
    for i, (tx, ty) in enumerate(((-4.1, 2.4), (-3.5, 2.1), (-2.9, 2.45), (-2.3, 2.1))):
        b.box((0.09, 0.55, 0.07), (tx, ty, -4.78), P[tones[i]], skip=('nz',))
        b.box((0.24, 0.15, 0.09), (tx, ty + 0.3, -4.78), color('#9fb0b3'), skip=('nz',))
    for i in range(5):
        b.cylinder(0.05, 0.05, 0.04, 8, (-3.9 + i * 0.4, 1.65, -4.8), P['ink'])


def shelf_items(b, P):
    tones = ('coral', 'cream', 'teal', 'sun')
    for i in range(11):
        h = 0.32 + (i * 7 % 4) * 0.05
        b.box((0.13, h, 0.26), (-4.4 + i * 0.17, 1.19 + h / 2, -4.68), P[tones[i % 4]], skip=('ny', 'nz'))
    b.cylinder(0.08, 0.1, 0.06, 8, (-2.0, 1.22, -4.68), P['ink'])
    b.blob(0.2, (-2.0, 1.45, -4.68), color('#5bb7c7'))


def posters(b, layout, P):
    """Hai tranh trừu tượng trên tường phải."""
    W, _, _, T = _room(layout)
    wall = W - T / 2
    for zc in (1.6, 3.3):
        b.box((0.04, 1.2, 0.9), (wall - 0.02, 2.05, zc), P['ink'], skip=('px',))
        b.box((0.02, 1.06, 0.76), (wall - 0.045, 2.05, zc), P['cream'], skip=('px',))
    for i, tone in enumerate(('sun', 'coral', 'teal')):
        b.box((0.01, 0.18, 0.6), (wall - 0.058, 2.3 - i * 0.25, 1.6), P[tone], skip=('px',))
    tones = ('coral', 'teal', 'sun', 'deep')
    for r in range(3):
        for c in range(3):
            b.box((0.01, 0.18, 0.18), (wall - 0.058, 2.3 - r * 0.25, 3.3 - 0.22 + c * 0.22), P[tones[(r + c) % 4]], skip=('px',))


def sign(b, layout, P):
    board = next(bl for bl in layout['blocks'] if bl['id'] == 'sign_board')
    x, y, z = board['position']
    front = z + board['size'][2] / 2
    b.box((2.72, 0.6, 0.02), (x, y, front + 0.01), P['cream'], skip=('nz',))
    b.text('STEM LAB', 0.42, (x, y - 0.02, front + 0.024), P['ink'], depth=0.006)


def pendant_lamps(b, layout, P):
    """Đèn thả trần. Trả về chỗ đặt nguồn sáng khi nướng."""
    _, _, H, _ = _room(layout)
    t = layout['table']
    lights = []
    # Đèn thứ hai đặt lệch sang phải, không treo chắn trước màn hình lớn
    for lx, lz in ((t['x'], t['z']), (4.2, 1.2)):
        b.box((0.02, 0.68, 0.02), (lx, H - 0.34, lz), P['ink'])
        b.cylinder(0.1, 0.38, 0.3, 12, (lx, 2.97, lz), P['coral'])
        b._face(
            [Vector((lx + 0.38 * math.cos(2 * math.pi * i / 12), 2.819, lz + 0.38 * math.sin(2 * math.pi * i / 12))) for i in range(12)],
            P['cream'],
            Vector((0, -1, 0)),
        )
        lights.append((lx, 2.72, lz))
    return lights


# ---- cảnh xa (không nướng) ----------------------------------------------
def _ridge(b, fixed, start, end, step, heights, rgba, facing, axis):
    rnd = rand(heights[2])
    pos = start
    prev = heights[0] + rnd() * (heights[1] - heights[0])
    while pos < end:
        nxt = heights[0] + rnd() * (heights[1] - heights[0])
        a, c = pos, pos + step
        if axis == 'z':
            pts = [(fixed, -0.3, a), (fixed, -0.3, c), (fixed, nxt, c), (fixed, prev, a)]
        else:
            pts = [(a, -0.3, fixed), (c, -0.3, fixed), (c, nxt, fixed), (a, prev, fixed)]
        b._face([Vector(p) for p in pts], rgba, Vector(facing))
        prev, pos = nxt, c


def hills(b):
    """Dãy đồi rất xa, sau các dãy nhà trường."""
    _ridge(b, -75, -120, 120, 10, (6.0, 14.0, 11), color('#8fb9a0'), (1, 0, 0), 'z')
    _ridge(b, 85, -120, 120, 10, (6.0, 12.0, 37), color('#8fb9a0'), (0, 0, -1), 'x')
    _ridge(b, 75, -120, 120, 10, (6.0, 14.0, 41), color('#8fb9a0'), (-1, 0, 0), 'z')
