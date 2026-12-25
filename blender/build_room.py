"""Dựng phòng STEM Lab trong Blender, nướng ánh sáng, xuất cho web.

Không chạy trực tiếp, dùng: npm run room   (hoặc npm run room -- --quick)
Đọc:  blender/build/layout.json (xuất từ src/world/layout.ts)
Ghi:  public/models/room.glb, public/models/{room,campus}-lightmap.webp (+ -small cho điện thoại),
      src/world/room/room-meta.json, blender/room.blend (để mở chỉnh tay)
"""

import json
import os
import sys
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import bpy  # noqa: E402

import lab_bake  # noqa: E402
import lab_campus  # noqa: E402
import lab_room  # noqa: E402
import lab_scenery  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ARGS = sys.argv[sys.argv.index('--') + 1 :] if '--' in sys.argv else []
QUICK = '--quick' in ARGS

LIGHTMAP_SIZE = 1024 if QUICK else 2048
SAMPLES = 48 if QUICK else 768


def path(*parts):
    full = os.path.join(ROOT, *parts)
    os.makedirs(os.path.dirname(full), exist_ok=True)
    return full


def main():
    started = time.time()
    with open(path('blender', 'build', 'layout.json'), encoding='utf-8') as f:
        layout = json.load(f)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    P = lab_room.make_palette(layout)

    static, lamps = lab_room.build_static(layout, P)
    campus = lab_campus.build_campus_static(layout, P)
    doors = lab_room.build_doors(layout, P)
    screen = lab_room.build_screen(layout, P)
    backdrop = lab_scenery.build_backdrop(layout, P)
    lab_bake.give_vertex_material(doors + [screen, backdrop])
    for obj in (static, campus, backdrop):
        print(f'[room] {obj.name}: {len(obj.data.polygons)} mặt')

    lab_bake.setup_lights(lamps, P)
    meta = {'quick': QUICK}
    # Mỗi phần tĩnh một lightmap: phòng giữ được độ nét, sân không làm loãng lightmap phòng
    # Sân nhiều cỏ và nắng nên nén mạnh hơn một chút để giữ dung lượng
    for obj, name, quality in ((static, 'room', 90), (campus, 'campus', 82)):
        lab_bake.unwrap_lightmap(obj)
        image = lab_bake.bake_lightmap(obj, LIGHTMAP_SIZE, SAMPLES)
        scale = lab_bake.save_lightmap(
            image,
            path('public', 'models', f'{name}-lightmap.webp'),
            path('public', 'models', f'{name}-lightmap-small.webp'),
            LIGHTMAP_SIZE // 2,
            quality=quality,
        )
        meta[name] = {'lightMapScale': round(scale, 5), 'lightMapSize': LIGHTMAP_SIZE}
        print(f'[room] Lightmap {name}: hệ số {scale:.4f}')

    lab_bake.export_glb([static, campus, *doors, screen, backdrop], path('public', 'models', 'room.glb'))
    with open(path('src', 'world', 'room', 'room-meta.json'), 'w', encoding='utf-8') as f:
        json.dump(meta, f, indent=2)
        f.write('\n')

    bpy.ops.wm.save_as_mainfile(filepath=path('blender', 'room.blend'))
    print(f'[room] Xong sau {time.time() - started:.0f} giây')


main()
