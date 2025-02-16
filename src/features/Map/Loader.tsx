import { Html, useProgress } from "@react-three/drei";

export function Loader() {
  const { progress, loaded, total } = useProgress();
  return (
    <Html
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        flexDirection: "column",
      }}
    >
      <span>Loading...</span>
      <span
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          flexDirection: "row",
          gap: "0.25rem",
          fontWeight: "bold",
        }}
      >
        <span>{progress.toFixed(2)}%</span>
        <span>
          ({loaded}/{total})
        </span>
      </span>
    </Html>
  );
}
