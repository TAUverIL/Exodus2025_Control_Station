import { useGLTF } from "@react-three/drei";

export default function MarsTerrain(props: any) {
  const { nodes, materials } = useGLTF("/MarsTerrain-transformed.glb");
  return (
    <group
      scale={[5, 5, 5]}
      position={[-4, -0.14, 10]}
      rotation={[-Math.PI / 2, 0, 0]}
      receiveShadow={true}
      {...props}
      dispose={null}
    >
      {/* @ts-ignore */}
      <mesh
        castShadow={true}
        receiveShadow={true}
        geometry={nodes["Node-Mesh"].geometry}
        material={materials.material_0}
      />
      {/* @ts-ignore */}
      <mesh
        castShadow={true}
        receiveShadow={true}
        geometry={nodes["Node-Mesh_1"].geometry}
        material={materials.material_1}
      />
      {/* @ts-ignore */}
      <mesh
        castShadow={true}
        receiveShadow={true}
        geometry={nodes["Node-Mesh_2"].geometry}
        material={materials.material_2}
      />
      {/* @ts-ignore */}
      <mesh
        castShadow={true}
        receiveShadow={true}
        geometry={nodes["Node-Mesh_3"].geometry}
        material={materials.material_3}
      />
      {/* @ts-ignore */}
      <mesh
        castShadow={true}
        receiveShadow={true}
        geometry={nodes["Node-Mesh_4"].geometry}
        material={materials.material_4}
      />
      {/* @ts-ignore */}
      <mesh
        castShadow={true}
        receiveShadow={true}
        geometry={nodes["Node-Mesh_5"].geometry}
        material={materials.material_5}
      />
      {/* @ts-ignore */}
      <mesh
        castShadow={true}
        receiveShadow={true}
        geometry={nodes["Node-Mesh_6"].geometry}
        material={materials.material_6}
      />
      {/* @ts-ignore */}
      <mesh
        castShadow={true}
        receiveShadow={true}
        geometry={nodes["Node-Mesh_7"].geometry}
        material={materials.material_7}
      />
      {/* @ts-ignore */}
      <mesh
        castShadow={true}
        receiveShadow={true}
        geometry={nodes["Node-Mesh_8"].geometry}
        material={materials.material_8}
      />
    </group>
  );
}

useGLTF.preload("/MarsTerrain-transformed.glb");
