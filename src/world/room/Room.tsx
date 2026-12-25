import type { Block } from '../layout';
import { material } from '../theme';

type Props = { blocks: readonly Block[] };

/** Phòng khối xám: mỗi khối trong layout là một hộp. */
export function Room({ blocks }: Props) {
  return (
    <group name="room">
      {blocks.map((block) => (
        <mesh
          key={block.id}
          name={block.id}
          position={block.position}
          material={material(block.color)}
          castShadow={block.castShadow ?? true}
          receiveShadow
        >
          <boxGeometry args={block.size} />
        </mesh>
      ))}
    </group>
  );
}
