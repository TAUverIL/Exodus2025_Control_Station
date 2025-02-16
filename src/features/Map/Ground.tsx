import { useEffect, useRef } from "react";
import { BufferGeometry, Float32BufferAttribute, Mesh } from "three";
import { Triplet, useHeightfield } from "@react-three/cannon";
//@ts-expect-error: Cannot find module 'three/examples/jsm/controls/OrbitControls' for some reason
import { GLTFReferenceType } from "three/examples/jsm/loaders/GLTFLoader";
import { Gltf } from "@react-three/drei";
import { HEIGHTS } from "@/lib/hmap.ts";
import { Vector3 } from "@react-three/fiber";

export function HeightmapGeometry({
  elementSize,
  heights,
}: {
  elementSize: number;
  heights: number[][];
}) {
  const ref = useRef<BufferGeometry>(null);

  useEffect(() => {
    if (!ref.current) return;
    const dx = elementSize;
    const dy = elementSize;

    const vertices = heights.flatMap((row, i) =>
      row.flatMap((z, j) => [i * dx, j * dy, z]),
    );

    const indices = [];
    for (let i = 0; i < heights.length - 1; i++) {
      for (let j = 0; j < heights[i].length - 1; j++) {
        const stride = heights[i].length;
        const index = i * stride + j;
        indices.push(index + 1, index + stride, index + stride + 1);
        indices.push(index + stride, index + 1, index);
      }
    }

    ref.current.setIndex(indices);
    ref.current.setAttribute(
      "position",
      new Float32BufferAttribute(vertices, 3),
    );
    ref.current.computeVertexNormals();
    ref.current.computeBoundingBox();
    ref.current.computeBoundingSphere();
  }, [heights]);

  return <bufferGeometry ref={ref} />;
}

export function Heightfield({
  elementSize,
  heights,
  position,
  rotation,
}: {
  elementSize: number;
  heights: number[][];
  position: Triplet;
  rotation: Triplet;
}) {
  const [ref] = useHeightfield<GLTFReferenceType>(
    () => ({
      args: [heights, { elementSize }],
      position,
      rotation,
    }),
    useRef<Mesh>(null),
  );
  return (
    <group ref={ref}>
      <Gltf
        src={"/MarsTerrain.glb"}
        scale={[5, 5, 5]}
        receiveShadow={true}
        castShadow={true}
        position={[51, 23, 3.7]}
      />
      <HeightmapGeometry heights={heights} elementSize={elementSize} />
    </group>
  );
}

const rotateHeights = (heights: number[][]) => {
  return heights[0].map((_, colIndex) => {
    return heights.map((row) => {
      return row[colIndex];
    });
  });
};

function scaleMatrix(
  squareMatrix: number[][],
  newWidth: number,
  newHeight: number,
): number[][] {
  const oldSize = squareMatrix.length;
  const newMatrix: number[][] = Array.from({ length: newHeight }, () =>
    new Array(newWidth).fill(0),
  );

  for (let i = 0; i < newHeight; i++) {
    for (let j = 0; j < newWidth; j++) {
      const srcX = (j / (newWidth - 1)) * (oldSize - 1);
      const srcY = (i / (newHeight - 1)) * (oldSize - 1);

      const x0 = Math.floor(srcX);
      const x1 = Math.min(x0 + 1, oldSize - 1);
      const y0 = Math.floor(srcY);
      const y1 = Math.min(y0 + 1, oldSize - 1);

      const dx = srcX - x0;
      const dy = srcY - y0;

      const top = squareMatrix[y0][x0] * (1 - dx) + squareMatrix[y0][x1] * dx;
      const bottom =
        squareMatrix[y1][x0] * (1 - dx) + squareMatrix[y1][x1] * dx;
      newMatrix[i][j] = top * (1 - dy) + bottom * dy;
    }
  }

  return newMatrix;
}

export const Ground = () => {
  // const [ref] = usePlane<GLTFReferenceType>(() => ({
  //   rotation: [-Math.PI / 2, 0, 0],
  //   position: [-15, -1, 55],
  // }));

  const transformHeightsByScale = (heights: number[][]) => {
    const scale = 10;
    return heights.map((row) => {
      return row.map((height) => {
        return height * scale;
      });
    });
  };

  const heights = scaleMatrix(
    rotateHeights(transformHeightsByScale(HEIGHTS)),
    108,
    70,
  );

  const POSITION: [x: number, y: number, z: number] = [-35, 0, 55];
  const ROTATION: Vector3 = [-Math.PI / 2, 0, 0];

  return (
    <Heightfield
      elementSize={1.95}
      heights={heights}
      position={POSITION}
      rotation={ROTATION}
    />
  );
};
