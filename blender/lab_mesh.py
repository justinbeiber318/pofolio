"""Bộ dựng hình low-poly cho STEM Lab.

Mọi toạ độ viết theo three.js (y hướng lên, +z về phía cửa), giống src/world/layout.ts.
Lúc tạo mesh Blender mới đổi sang trục của Blender (z hướng lên). Bộ xuất glTF đổi ngược lại.
Màu tô theo từng mặt bằng thuộc tính màu 'Col', không dùng texture.
"""

import math

import bmesh
import bpy
from mathutils import Matrix, Vector

# three (x, y, z) -> Blender (x, -z, y)
THREE_TO_BLENDER = Matrix(((1, 0, 0, 0), (0, 0, -1, 0), (0, 1, 0, 0), (0, 0, 0, 1)))
BLENDER_TO_THREE = THREE_TO_BLENDER.inverted()


def to_blender(point):
    return THREE_TO_BLENDER @ Vector(point)


def color(hex_code):
    """Mã màu sRGB '#rrggbb' -> màu tuyến tính RGBA cho thuộc tính màu."""
    hex_code = hex_code.lstrip('#')

    def channel(i):
        c = int(hex_code[i : i + 2], 16) / 255
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4

    return (channel(0), channel(2), channel(4), 1.0)


# Hướng của sáu mặt hộp, đặt tên theo trục three.js
FACES = {
    'px': (Vector((1, 0, 0)), ((1, -1, -1), (1, 1, -1), (1, 1, 1), (1, -1, 1))),
    'nx': (Vector((-1, 0, 0)), ((-1, -1, -1), (-1, -1, 1), (-1, 1, 1), (-1, 1, -1))),
    'py': (Vector((0, 1, 0)), ((-1, 1, -1), (-1, 1, 1), (1, 1, 1), (1, 1, -1))),
    'ny': (Vector((0, -1, 0)), ((-1, -1, -1), (1, -1, -1), (1, -1, 1), (-1, -1, 1))),
    'pz': (Vector((0, 0, 1)), ((-1, -1, 1), (1, -1, 1), (1, 1, 1), (-1, 1, 1))),
    'nz': (Vector((0, 0, -1)), ((-1, -1, -1), (-1, 1, -1), (1, 1, -1), (1, -1, -1))),
}


class MeshBuilder:
    """Gom nhiều khối vào một bmesh. Mỗi mặt mang màu riêng."""

    def __init__(self):
        self.bm = bmesh.new()
        self.col = self.bm.loops.layers.float_color.new('Col')

    # ---- nền tảng -------------------------------------------------------
    def _face(self, points, rgba, outward=None):
        verts = [self.bm.verts.new(p) for p in points]
        face = self.bm.faces.new(verts)
        face.normal_update()
        if outward is not None and face.normal.dot(outward) < 0:
            face.normal_flip()
        for loop in face.loops:
            loop[self.col] = rgba
        return face

    def paint(self, faces, rgba):
        for face in faces:
            for loop in face.loops:
                loop[self.col] = rgba

    # ---- khối cơ bản ----------------------------------------------------
    def box(self, size, pos, rgba, rot_y=0.0, skip=(), face_colors=None, rot_x=0.0, rot_z=0.0):
        """Hộp theo kích thước và tâm kiểu three.js. `skip`: các mặt không vẽ (bị che)."""
        half = Vector(size) / 2
        rot = Matrix.Rotation(rot_y, 3, 'Y') @ Matrix.Rotation(rot_x, 3, 'X') @ Matrix.Rotation(rot_z, 3, 'Z')
        center = Vector(pos)
        for name, (normal, corners) in FACES.items():
            if name in skip:
                continue
            pts = [center + rot @ Vector((c[0] * half.x, c[1] * half.y, c[2] * half.z)) for c in corners]
            face_rgba = (face_colors or {}).get(name, rgba)
            self._face(pts, face_rgba, rot @ normal)

    def cylinder(self, r_top, r_bottom, height, segments, pos, rgba, top=True, bottom=False, rot_y=0.0):
        cx, cy, cz = pos
        y0, y1 = cy - height / 2, cy + height / 2

        def ring(r, y):
            return [
                Vector((cx + r * math.cos(rot_y + 2 * math.pi * i / segments), y, cz + r * math.sin(rot_y + 2 * math.pi * i / segments)))
                for i in range(segments)
            ]

        low, high = ring(r_bottom, y0), ring(r_top, y1)
        for i in range(segments):
            j = (i + 1) % segments
            mid = (low[i] + low[j] + high[i] + high[j]) / 4
            outward = Vector((mid.x - cx, 0, mid.z - cz))
            if r_top > 0:
                self._face([low[i], low[j], high[j], high[i]], rgba, outward)
            else:
                self._face([low[i], low[j], Vector((cx, y1, cz))], rgba, outward)
        if top and r_top > 0:
            self._face(high, rgba, Vector((0, 1, 0)))
        if bottom:
            self._face(low, rgba, Vector((0, -1, 0)))

    def blob(self, radius, pos, rgba, squash=1.0, subdivisions=1):
        """Khối cầu low-poly (lá cây, quả địa cầu)."""
        matrix = Matrix.Translation(pos) @ Matrix.Diagonal((1, squash, 1, 1))
        result = bmesh.ops.create_icosphere(self.bm, subdivisions=subdivisions, radius=radius, matrix=matrix)
        faces = {f for v in result['verts'] for f in v.link_faces}
        self.paint(faces, rgba)

    def flat_disc(self, radius, segments, pos, rgba):
        cx, cy, cz = pos
        pts = [Vector((cx + radius * math.cos(2 * math.pi * i / segments), cy, cz + radius * math.sin(2 * math.pi * i / segments))) for i in range(segments)]
        self._face(pts, rgba, Vector((0, 1, 0)))

    def text(self, body, size, pos, rgba, depth=0.01):
        """Chữ trang trí (biển hiệu). Mặt chữ hướng về +z của three.js."""
        curve = bpy.data.curves.new('label', 'FONT')
        curve.body = body
        curve.size = size
        curve.extrude = depth
        curve.align_x = 'CENTER'
        curve.align_y = 'CENTER'
        obj = bpy.data.objects.new('label', curve)
        bpy.context.scene.collection.objects.link(obj)
        depsgraph = bpy.context.evaluated_depsgraph_get()
        mesh = bpy.data.meshes.new_from_object(obj.evaluated_get(depsgraph))
        # Chữ nằm trên mặt XY, nhìn về +Z của chính nó. Đọc thẳng như toạ độ three: nhìn về +z (ra sân).
        mesh.transform(Matrix.Translation(pos))
        before = set(self.bm.faces)
        self.bm.from_mesh(mesh)
        # Ghép mesh có thể tạo lại lớp màu, lấy lại theo tên
        self.col = self.bm.loops.layers.float_color['Col']
        self.paint(set(self.bm.faces) - before, rgba)
        bpy.data.objects.remove(obj)
        bpy.data.curves.remove(curve)
        bpy.data.meshes.remove(mesh)

    def fake_light(self, direction=(-0.5, 0.8, 0.3), ambient=0.72):
        """Tô sáng tối theo hướng mặt, cho vật không nướng ánh sáng (cảnh xa)."""
        light = Vector(direction).normalized()
        for face in self.bm.faces:
            face.normal_update()
            k = ambient + (1 - ambient) * max(0.0, face.normal.dot(light))
            for loop in face.loops:
                r, g, b, a = loop[self.col]
                loop[self.col] = (r * k, g * k, b * k, a)

    # ---- xuất ra object Blender ------------------------------------------
    def to_object(self, name, origin=(0, 0, 0)):
        """Tạo object. Hình dựng theo toạ độ phòng; `origin` (toạ độ three) thành gốc của object, ví dụ bản lề cửa."""
        offset = Matrix.Translation(-Vector(origin))
        bmesh.ops.transform(self.bm, matrix=THREE_TO_BLENDER @ offset, verts=self.bm.verts)
        bmesh.ops.remove_doubles(self.bm, verts=self.bm.verts, dist=0.0005)
        mesh = bpy.data.meshes.new(name)
        self.bm.to_mesh(mesh)
        self.bm.free()
        attr = mesh.color_attributes.get('Col')
        if attr is not None:
            mesh.color_attributes.active_color = attr
            mesh.color_attributes.render_color_index = mesh.color_attributes.active_color_index
        obj = bpy.data.objects.new(name, mesh)
        obj.location = to_blender(origin)
        bpy.context.scene.collection.objects.link(obj)
        return obj
