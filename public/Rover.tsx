import { useGLTF } from "@react-three/drei";

export default function Rover(props: any) {
  const { nodes, materials } = useGLTF("/Rover-transformed.glb");
  return (
    <group {...props} castShadow={true} receiveShadow={true} dispose={null}>
      <group position={[1.063, -0.05, 1.095]}>
        <mesh
          // @ts-ignore
          geometry={nodes.Cylinder000.geometry}
          material={materials.wheels}
          castShadow={true}
          receiveShadow={true}
        />
        <mesh
          // @ts-ignore
          geometry={nodes.Cylinder000_1.geometry}
          material={materials.tex_02}
          castShadow={true}
          receiveShadow={true}
        />
        <mesh
          // @ts-ignore
          geometry={nodes.Cylinder000_2.geometry}
          material={materials.tex_01}
          castShadow={true}
          receiveShadow={true}
        />
        <mesh
          // @ts-ignore
          geometry={nodes.Cylinder000_3.geometry}
          material={materials.parts_AO}
          castShadow={true}
          receiveShadow={true}
        />
        <mesh
          // @ts-ignore
          geometry={nodes.Cylinder000_4.geometry}
          material={materials.tex_03}
          castShadow={true}
          receiveShadow={true}
        />
        <mesh
          // @ts-ignore
          geometry={nodes.Cylinder000_5.geometry}
          material={materials.tex_05}
          castShadow={true}
          receiveShadow={true}
        />
        <mesh
          // @ts-ignore
          geometry={nodes.Cylinder000_6.geometry}
          material={materials.tex_04}
          castShadow={true}
          receiveShadow={true}
        />
        <mesh
          // @ts-ignore
          geometry={nodes.Cylinder000_7.geometry}
          material={materials.tex_03a}
          castShadow={true}
          receiveShadow={true}
        />
        <mesh
          // @ts-ignore
          geometry={nodes.Cylinder000_8.geometry}
          material={materials.internals}
          castShadow={true}
          receiveShadow={true}
        />
      </group>
    </group>
  );
}

useGLTF.preload("/Rover-transformed.glb");
