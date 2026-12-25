"""Cảnh xa quanh sân: sân chơi, sân bóng, dãy nhà trường, vườn bên trái phòng, cây và đồi.

Không đi tới được, không nướng ánh sáng: tô sáng tối giả theo hướng mặt (rẻ, một draw call).
Phần chuyển động (ghế xích đu, ván bập bênh, học sinh, quả bóng) do web dựng, xem src/world/campus/.
Trường chung chung: không tên, không biểu tượng của trường thật nào.
"""

import math

from mathutils import Vector

import lab_props as props
from lab_mesh import MeshBuilder, color

WALL = '#f4dfae'
ROOF = '#d9744f'
GLASS = '#9fd6dc'


# ---- sân chơi -----------------------------------------------------------
def playground(b, s, P):
    pad = color('#e8c590')
    b.box((22, 0.03, 10.4), (0, -0.03, 23.6), pad, skip=('ny',))
    for x0, z0, x1, z1 in ((-11, 18.4, 11, 18.6), (-11, 28.6, 11, 28.8), (-11.2, 18.4, -11, 28.8), (11, 18.4, 11.2, 28.8)):
        b.box((x1 - x0, 0.12, z1 - z0), ((x0 + x1) / 2, 0.04, (z0 + z1) / 2), P['teal'], skip=('ny',))

    sw = s['swings']
    for sx in (sw['x'] - 1.4, sw['x'] + 1.4):
        for dz, tilt in ((-0.55, 0.24), (0.55, -0.24)):
            b.box((0.1, sw['pivotY'] + 0.1, 0.1), (sx, sw['pivotY'] / 2, sw['z'] + dz / 2), P['teal'], rot_x=tilt)
    b.box((3.0, 0.12, 0.12), (sw['x'], sw['pivotY'], sw['z']), P['ink'])

    sl = s['slide']
    x, z = sl['x'], sl['z']
    b.box((0.9, 0.1, 0.9), (x, 1.5, z + 1.0), P['sun'])
    for dx in (-0.4, 0.4):
        b.box((0.08, 1.55, 0.08), (x + dx, 0.75, z + 0.6), P['ink'])
        b.box((0.08, 1.55, 0.08), (x + dx, 0.75, z + 1.4), P['ink'])
    for k in range(4):
        b.box((0.8, 0.05, 0.05), (x, 0.35 + k * 0.32, z + 1.45), P['ink'])
    length = math.hypot(2.4, 1.35)
    angle = math.atan2(1.35, 2.4)
    b.box((0.6, 0.05, length), (x, 0.85, z - 0.6), P['coral'], rot_x=angle)
    for dx in (-0.32, 0.32):
        b.box((0.05, 0.16, length), (x + dx, 0.93, z - 0.6), P['coral'], rot_x=angle)

    ss = s['seesaw']
    b.box((0.3, ss['pivotY'], 0.5), (ss['x'], ss['pivotY'] / 2, ss['z']), P['teal'], skip=('ny',))

    h = s['hoop']
    b.cylinder(0.08, 0.09, 3.2, 6, (h['x'], 1.6, h['z'] + 0.4), P['ink'])
    b.box((1.2, 0.8, 0.06), (h['x'], 3.25, h['z'] + 0.3), P['cream'])
    for dx, dz, w, d in ((0, -0.22, 0.46, 0.04), (0, 0.18, 0.46, 0.04), (-0.21, -0.02, 0.04, 0.4), (0.21, -0.02, 0.04, 0.4)):
        b.box((w, 0.04, d), (h['x'] + dx, 3.0, h['z'] + dz), P['coral'])

    # Hố cát
    for dx, dz, w, d in ((0, -1, 2.2, 0.15), (0, 1, 2.2, 0.15), (-1, 0, 0.15, 2.2), (1, 0, 0.15, 2.2)):
        b.box((w, 0.2, d), (7.5 + dx, 0.07, 21 + dz), P['coral'], skip=('ny',))
    b.box((1.9, 0.02, 1.9), (7.5, 0.06, 21), color('#f1dca8'), skip=props.TOP_ONLY)


def field(b, s, P):
    f = s['field']
    stripes = (color('#7fb874'), color('#8cc084'))
    for i in range(8):
        b.box((24, 0.01, 1.2), (0, -0.04, f['z'] - 4.8 + i * 1.2 + 0.6), stripes[i % 2], skip=props.TOP_ONLY)
    line = color('#f4f1e6')
    for x0, z0, x1, z1 in ((-11, f['z'] - 4.6, 11, f['z'] - 4.5), (-11, f['z'] + 4.5, 11, f['z'] + 4.6), (-11, f['z'] - 4.6, -10.9, f['z'] + 4.6), (10.9, f['z'] - 4.6, 11, f['z'] + 4.6), (-0.05, f['z'] - 4.6, 0.05, f['z'] + 4.6)):
        b.box((x1 - x0, 0.01, z1 - z0), ((x0 + x1) / 2, -0.03, (z0 + z1) / 2), line, skip=props.TOP_ONLY)
    for gx in f['goals']:
        for dz in (-1.2, 1.2):
            b.box((0.1, 1.2, 0.1), (gx, 0.6, f['z'] + dz), line)
        b.box((0.1, 0.1, 2.5), (gx, 1.2, f['z']), line)


# ---- dãy nhà ------------------------------------------------------------
def building(b, x0, x1, z0, z1, floors, facade, P):
    """Nhà lớp học nhiều tầng. `facade`: mặt có cửa sổ nhìn về sân ('nz', 'px' hoặc 'nx')."""
    height = floors * 3.3 + 0.6
    cx, cz = (x0 + x1) / 2, (z0 + z1) / 2
    b.box((x1 - x0, height, z1 - z0), (cx, height / 2 - 0.06, cz), color(WALL), skip=('ny',))
    b.box((x1 - x0 + 0.8, 0.45, z1 - z0 + 0.8), (cx, height + 0.1, cz), color(ROOF))
    b.box((x1 - x0 + 0.06, 0.9, z1 - z0 + 0.06), (cx, 0.39, cz), P['teal'], skip=('ny', 'py'))

    normal = {'nz': Vector((0, 0, -1)), 'px': Vector((1, 0, 0)), 'nx': Vector((-1, 0, 0))}[facade]
    if facade == 'nz':
        along0, along1, plane = x0, x1, z0
    else:
        along0, along1, plane = z0, z1, (x1 if facade == 'px' else x0)

    def at(u, y, out):
        if facade == 'nz':
            return (u, y, plane - out)
        return (plane + out * normal.x, y, u)

    glass, frame, band = color(GLASS), P['cream'], P['teal']
    count = int((along1 - along0 - 2) / 3.2)
    for floor in range(floors):
        y = 1.0 + floor * 3.3 + 1.3
        # Hành lang có lan can
        size = (along1 - along0, 0.12, 0.6) if facade == 'nz' else (0.6, 0.12, along1 - along0)
        b.box(size, at((along0 + along1) / 2, y - 1.55, 0.3), band)
        for k in range(count):
            u = along0 + 1.6 + k * 3.2 + 1.0
            fsize = (1.9, 1.7, 0.04) if facade == 'nz' else (0.04, 1.7, 1.9)
            gsize = (1.6, 1.4, 0.04) if facade == 'nz' else (0.04, 1.4, 1.6)
            b.box(fsize, at(u, y, 0.02), frame)
            b.box(gsize, at(u, y, 0.045), glass)


def buildings(b, P):
    building(b, -34, 34, 44, 52, 3, 'nz', P)
    building(b, -40, -30, -12, 40, 3, 'px', P)
    building(b, 30, 40, -12, 40, 3, 'nx', P)


# ---- vườn bên trái phòng --------------------------------------------------
def garden(b, s, P):
    g = s['gardenPath']
    tones = (color('#ddd3bd'), color('#cfc3a8'))
    z = g['z0'] - 2
    k = 0
    while z < g['z1'] + 1.5:
        b.box((1.2, 0.03, 0.62), (g['x'], -0.03, z), tones[k % 2], skip=('ny',))
        z += 0.7
        k += 1
    flowers = (P['coral'], P['sun'], color('#f2a7c3'))
    rnd = props.rand(29)
    for i in range(16):
        fz = g['z0'] - 1.5 + i * 0.6
        fx = g['x'] + (1.2 if i % 2 else -1.2) + rnd() * 0.3
        b.blob(0.18, (fx, 0.1, fz), flowers[i % 3])
        b.blob(0.22, (fx, -0.02, fz), P['hedge'], squash=0.6)


def trees(b, P):
    rnd = props.rand(5)
    greens = (P['hedge'], color('#4fae62'), color('#2f7d45'))
    spots = [(-13, -6), (-13.5, -1), (-12.5, 4), (-15, 9), (-14, 15), (14, 8), (15, 14), (-16, 22), (16, 22), (-18, 36), (18, 36), (-24, 30), (24, 30)]
    spots += [(-22 + i * 5 + rnd() * 2, 41 + rnd() * 1.5) for i in range(9)]
    for i, (tx, tz) in enumerate(spots):
        height = 1.4 + rnd() * 0.8
        b.box((0.28, height, 0.28), (tx, height / 2 - 0.06, tz), P['wood_dark'], skip=('ny',))
        b.blob(1.0 + rnd() * 0.6, (tx, height + 0.5, tz), greens[i % 3], squash=1.15)


def build_backdrop(layout, P):
    s = layout['campus']['scenery']
    b = MeshBuilder()
    b.box((200, 0.1, 200), (0, -0.11, 0), color('#8cc084'), skip=('px', 'nx', 'ny', 'pz', 'nz'))
    playground(b, s, P)
    field(b, s, P)
    buildings(b, P)
    garden(b, s, P)
    trees(b, P)
    props.hills(b)
    b.fake_light()
    obj = b.to_object('backdrop')
    obj.hide_render = True  # không chắn ánh sáng trời lúc nướng
    return obj
