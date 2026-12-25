import { useThree } from '@react-three/fiber';
import { useKeyboard } from '../input/useKeyboard';
import { useMouseLook } from '../input/useMouseLook';

/** Gắn bàn phím và chuột vào object input chung. */
export function Controls({ enabled }: { enabled: boolean }) {
  const canvas = useThree((s) => s.gl.domElement);
  useKeyboard(enabled);
  useMouseLook(canvas, enabled);
  return null;
}
