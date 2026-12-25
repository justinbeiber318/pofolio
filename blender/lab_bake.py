"""Đèn, nướng ánh sáng vào lightmap, xuất GLB.

Lightmap chỉ chứa độ sáng (không có màu vật). Màu vật nằm ở thuộc tính màu từng mặt.
Trên web: màu = màu mặt × lightmap, vẽ bằng vật liệu không tính đèn nên rất nhẹ.
"""

import math

import bpy
import numpy as np
from mathutils import Vector

from lab_mesh import THREE_TO_BLENDER, color, to_blender


def _direction(three_dir):
    return (THREE_TO_BLENDER.to_3x3() @ Vector(three_dir)).normalized()


def setup_lights(lamp_positions, P):
    scene = bpy.context.scene
    world = bpy.data.worlds.new('sky')
    world.use_nodes = True
    bg = world.node_tree.nodes['Background']
    bg.inputs['Color'].default_value = P['sky']
    bg.inputs['Strength'].default_value = 1.3
    scene.world = world

    # Nắng chiếu qua cửa sổ trái và lên mặt tiền, giống bản thử: từ (-9, 8, 5) về gốc
    sun_data = bpy.data.lights.new('sun', 'SUN')
    sun_data.energy = 3.2
    sun_data.color = color('#ffe2b0')[:3]
    sun_data.angle = math.radians(2.5)
    sun = bpy.data.objects.new('sun', sun_data)
    sun.rotation_euler = _direction((9, -8, -6)).to_track_quat('-Z', 'Y').to_euler()
    scene.collection.objects.link(sun)

    # Ánh sáng trần dịu cho cả phòng
    fill_data = bpy.data.lights.new('ceiling_fill', 'AREA')
    fill_data.shape = 'RECTANGLE'
    fill_data.size, fill_data.size_y = 9.0, 7.0
    fill_data.energy = 420
    fill_data.color = color('#fffaf3')[:3]
    fill = bpy.data.objects.new('ceiling_fill', fill_data)
    fill.location = to_blender((0.4, 3.7, -0.2))
    scene.collection.objects.link(fill)

    for i, pos in enumerate(lamp_positions):
        data = bpy.data.lights.new(f'lamp_{i}', 'POINT')
        data.energy = 70
        data.shadow_soft_size = 0.15
        data.color = color('#ffd59a')[:3]
        lamp = bpy.data.objects.new(f'lamp_{i}', data)
        lamp.location = to_blender(pos)
        scene.collection.objects.link(lamp)


def _select_only(objects):
    bpy.ops.object.select_all(action='DESELECT')
    for obj in objects:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = objects[0]


def unwrap_lightmap(obj):
    _select_only([obj])
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=0.002, area_weight=0.0, correct_aspect=True, scale_to_bounds=False)
    bpy.ops.uv.pack_islands(rotate=True, margin=0.003)
    bpy.ops.object.mode_set(mode='OBJECT')


def _bake_material(obj, image):
    mat = bpy.data.materials.new('lab_vertex')
    mat.use_nodes = True
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    bsdf = nodes['Principled BSDF']
    bsdf.inputs['Roughness'].default_value = 0.9
    attr = nodes.new('ShaderNodeVertexColor')
    attr.layer_name = 'Col'
    links.new(attr.outputs['Color'], bsdf.inputs['Base Color'])
    target = nodes.new('ShaderNodeTexImage')
    target.image = image
    nodes.active = target
    obj.data.materials.clear()
    obj.data.materials.append(mat)
    return mat


def give_vertex_material(objects):
    """Vật không nướng vẫn cần vật liệu có màu mặt để chặn và hắt ánh sáng đúng."""
    for obj in objects:
        mat = bpy.data.materials.new(f'{obj.name}_vertex')
        mat.use_nodes = True
        nodes = mat.node_tree.nodes
        attr = nodes.new('ShaderNodeVertexColor')
        attr.layer_name = 'Col'
        mat.node_tree.links.new(attr.outputs['Color'], nodes['Principled BSDF'].inputs['Base Color'])
        obj.data.materials.append(mat)


def bake_lightmap(obj, size, samples):
    scene = bpy.context.scene
    scene.render.engine = 'CYCLES'
    prefs = bpy.context.preferences.addons['cycles'].preferences
    for device_type in ('OPTIX', 'CUDA'):
        try:
            prefs.compute_device_type = device_type
            prefs.get_devices()
            if any(d.type == device_type for d in prefs.devices):
                for d in prefs.devices:
                    d.use = d.type == device_type
                scene.cycles.device = 'GPU'
                print(f'[room] Nướng bằng GPU ({device_type})')
                break
        except TypeError:
            continue
    scene.cycles.samples = samples
    scene.cycles.max_bounces = 6
    scene.cycles.diffuse_bounces = 4

    image = bpy.data.images.new('lightmap_hdr', size, size, float_buffer=True, alpha=False)
    _bake_material(obj, image)
    _select_only([obj])
    bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}, margin=12, margin_type='EXTEND', use_clear=True)
    return image


def save_lightmap(image, path, small_path, small_size, quality):
    """Đổi về 0..1 theo độ sáng 99.5%, mã hoá sRGB, lưu WebP (bản đủ và bản nhỏ cho điện thoại).
    Trả về hệ số đã nhân."""
    width, height = image.size
    data = np.empty(width * height * 4, dtype=np.float32)
    image.pixels.foreach_get(data)
    rgb = data.reshape(-1, 4)[:, :3]
    lit = rgb.max(axis=1)
    lit = lit[lit > 1e-4]
    scale = 0.95 / float(np.percentile(lit, 99.5)) if lit.size else 1.0
    scaled = np.clip(rgb * scale, 0.0, 1.0)
    srgb = np.where(scaled <= 0.0031308, scaled * 12.92, 1.055 * np.power(scaled, 1 / 2.4) - 0.055)

    out = bpy.data.images.new('lightmap', width, height, alpha=False)
    out.colorspace_settings.name = 'sRGB'
    packed = np.ones((width * height, 4), dtype=np.float32)
    packed[:, :3] = srgb
    out.pixels.foreach_set(packed.ravel())
    out.file_format = 'WEBP'
    out.save(filepath=path, quality=quality)
    out.scale(small_size, small_size)
    out.save(filepath=small_path, quality=quality)
    return scale


def export_glb(objects, path):
    _select_only(objects)
    bpy.ops.export_scene.gltf(
        filepath=path,
        export_format='GLB',
        use_selection=True,
        export_yup=True,
        export_apply=True,
        export_texcoords=True,
        # Không cần pháp tuyến: phần tĩnh không tính đèn, cửa dùng flatShading (tự tính mặt phẳng)
        export_normals=False,
        export_materials='NONE',
        export_vertex_color='ACTIVE',
        export_active_vertex_color_when_no_material=True,
        export_animations=False,
        export_cameras=False,
        export_lights=False,
        # Nén hình khối; drei giải nén bằng MeshoptDecoder có sẵn, không tải gì thêm
        export_meshopt_compression_enable=True,
    )
