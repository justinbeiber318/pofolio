"""Dựng phòng từ các khối trong layout.json (xuất từ src/world/layout.ts).

Khối có va chạm giữ đúng vị trí và kích thước, chỉ đổi màu và bỏ các mặt bị che.
Chi tiết trang trí nằm ở lab_props.py.
"""

from lab_mesh import MeshBuilder, color
import lab_props as props

# Màu riêng của bản dựng Blender. Màu chính lấy từ palette của theme.ts.
EXTRA = {
    'wood_dark': '#b97f4f',
    'table_top': '#e8b57c',
    'console': '#24404a',
    'pegboard': '#dca36a',
    'paving': '#c9c2ad',
    'hedge': '#3f9b57',
    'door_glass': '#bfeaf0',
    # Sàn bớt cam (M6.2): ánh nắng nướng vào đã ấm sẵn
    'floor_a': '#d4ae88',
    'floor_b': '#c6a07b',
    'floor_c': '#cea782',
}


def make_palette(layout):
    hexes = dict(layout['palette'])
    hexes.update(EXTRA)
    return {name: color(code) for name, code in hexes.items()}


# id khối -> (màu, các mặt bỏ đi, màu riêng từng mặt)
def block_style(block_id, P):
    wall_out = {'pz': P['deep']}
    styles = {
        'ceiling': ('cream', ('px', 'nx', 'py', 'pz', 'nz'), None),
        'wall_back': ('wall', ('nz', 'py', 'ny'), None),
        'wall_right': ('wall', ('px', 'py', 'ny'), None),
        'wall_left_low': ('teal', ('nx', 'ny'), None),
        'wall_left_top': ('wall', ('nx', 'py'), None),
        # Mặt cạnh ở mép cửa luôn bị khung cửa và khối trên cửa che: bỏ đi, không thì nướng ra màu đen
        # và lem thành vạch trên tường phía trên cửa (vấn đề mở 23/12/2026)
        'wall_front_left': ('wall', ('py', 'ny', 'px'), wall_out),
        'wall_front_right': ('wall', ('py', 'ny', 'nx'), wall_out),
        'door_lintel': ('wall', ('py', 'px', 'nx'), wall_out),
        'table_top': ('table_top', ('ny',), None),
        'table_apron': ('deep', ('py', 'ny'), None),
        'screen_frame': ('ink', ('nz',), None),
        'screen_console': ('console', ('ny', 'nz'), None),
        'pegboard': ('pegboard', ('nz',), None),
        'wall_shelf': ('ink', ('ny', 'nz'), None),
        'door_frame_top': ('sun', (), None),
        'door_frame_left': ('sun', ('ny',), None),
        'door_frame_right': ('sun', ('ny',), None),
        'sign_board': ('coral', ('nz',), None),
    }
    if block_id in styles:
        return styles[block_id]
    if block_id.startswith('window_pillar'):
        return ('wall', ('nx', 'py', 'ny'), None)
    if block_id.startswith('table_leg'):
        return ('ink', ('py', 'ny'), None)
    if block_id.startswith('screen_console_leg'):
        return ('console', ('py', 'ny', 'nz'), None)
    return None


# Khối không vẽ thẳng thành hộp: tách thành object riêng hoặc dựng chi tiết hơn
SEPARATE = {'door_left', 'door_right', 'screen_surface'}


def build_static(layout, P):
    """Phòng và mặt tiền: mọi thứ đứng yên, gộp thành một mesh để nướng ánh sáng và vẽ một lần.
    Sân trường dựng riêng ở lab_campus.py."""
    campus_ids = set(layout['campus']['blockIds'])
    b = MeshBuilder()
    for block in layout['blocks']:
        bid = block['id']
        if bid in SEPARATE or bid in campus_ids:
            continue
        if bid == 'floor':
            props.floor_planks(b, layout, P)
        elif bid == 'box_stack':
            props.box_stack(b, block, P)
        elif bid == 'plant':
            props.plant(b, block, P)
        elif bid == 'cabinet_right':
            props.cabinet(b, block, P)
        elif bid == 'bookcase_front':
            props.bookcase(b, block, P)
        elif bid == 'coat_rack':
            props.coat_rack(b, block, P)
        elif bid.startswith('stool_'):
            props.stool(b, block, P)
        else:
            style = block_style(bid, P)
            if style is None:
                raise ValueError(f'Chưa có kiểu vẽ cho khối "{bid}" trong lab_room.py')
            name, skip, faces = style
            b.box(block['size'], block['position'], P[name], skip=skip, face_colors=faces)

    props.wainscot(b, layout, P)
    props.window_frames(b, layout, P)
    props.rug(b, layout, P)
    props.table_props(b, layout, P)
    props.pegboard_tools(b, P)
    props.shelf_items(b, P)
    props.posters(b, layout, P)
    props.sign(b, layout, P)
    props.door_header(b, layout, P)
    props.sill_plants(b, layout, P)
    lamps = props.pendant_lamps(b, layout, P)
    return b.to_object('room_static'), lamps


def build_doors(layout, P):
    """Hai cánh cửa, gốc object đặt ở bản lề để M1.5 xoay mở."""
    door = layout['door']
    half = door['width'] / 2
    objects = []
    for side, name in ((-1, 'door_left'), (1, 'door_right')):
        hx, hz = side * half, door['z']
        hinge = (hx, 0.0, hz)
        b = MeshBuilder()  # dựng theo toạ độ phòng; to_object tự dời gốc về bản lề
        inward = -side  # cánh trái kéo dài về +x, cánh phải về -x
        panel_w = half
        b.box((panel_w, door['height'], 0.1), (hx + inward * panel_w / 2, door['height'] / 2, hz), P['teal'])
        b.box((0.6, 1.0, 0.12), (hx + inward * panel_w / 2, door['height'] * 0.66, hz), P['door_glass'])
        b.box((0.06, 0.5, 0.2), (hx + inward * (panel_w - 0.12), 1.2, hz), P['sun'])
        objects.append(b.to_object(name, origin=hinge))
    return objects


def build_screen(layout, P):
    """Mặt màn hình lớn. Tách riêng để M4 dán slide lên."""
    screen = next(bl for bl in layout['blocks'] if bl['id'] == 'screen_surface')
    b = MeshBuilder()
    x, y, z = screen['position']
    w, h, _ = screen['size']
    b.box((w, h, 0.02), (x, y, z), P['deep'], skip=('nz', 'py', 'ny', 'px', 'nx'))
    return b.to_object('screen_surface', origin=(x, y, z))
