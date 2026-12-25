import { palette } from './theme';

/**
 * Phòng tĩnh đã nướng ánh sáng trong Blender, không dùng các đèn này.
 * Đèn ở đây chỉ chiếu vật chuyển động (cửa, sau này robot và NPC) cho hợp với ánh sáng đã nướng.
 * Không có bóng đổ thời gian thực, để máy yếu không bị lag.
 */
export function Lighting() {
  return (
    <>
      <color attach="background" args={[palette.sky]} />
      {/* Màu dưới là ánh sàn gỗ hắt lên */}
      <hemisphereLight args={['#fff6e4', '#d8c3a5', 1.7]} />
      <directionalLight position={[-9, 8, 5]} color="#ffe2b0" intensity={1.9} />
      <directionalLight position={[2, 3, 8]} intensity={0.8} />
    </>
  );
}
