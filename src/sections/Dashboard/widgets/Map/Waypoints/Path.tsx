import { memo } from "react";
import { Line } from "@react-three/drei";
import * as THREE from "three";
import { ExtendedWaypoint, Path, TPathSegment } from "@/lib/store.ts";

// Path Segment component
export const PathSegment = memo(
  ({
    segment,
    waypoints,
    pathIndex = 0,
  }: {
    segment: TPathSegment;
    waypoints: ExtendedWaypoint[];
    pathIndex?: number;
  }) => {
    const startWaypoint = waypoints.find(
      (w) => w.id === segment.startWaypointId,
    );
    const endWaypoint = waypoints.find((w) => w.id === segment.endWaypointId);

    if (!startWaypoint || !endWaypoint) return null;

    // Create lifted positions for the points (elevated above ground)
    const startPoint = new THREE.Vector3().copy(startWaypoint.position);
    const endPoint = new THREE.Vector3().copy(endWaypoint.position);

    // Lift the points to match the pin spheres (at y + 4)
    startPoint.y += 4;
    endPoint.y += 4;

    // Create midpoint for arcing the path
    const midPoint = new THREE.Vector3().lerpVectors(startPoint, endPoint, 0.5);
    const dist = startPoint.distanceTo(endPoint);

    // Adjust height based on segment position
    const baseHeightMultiplier = 0.2;
    const heightIncrement = 0.1;
    const heightMultiplier = baseHeightMultiplier + pathIndex * heightIncrement;

    midPoint.y += dist * heightMultiplier;

    // Create curve with control points for arc
    const curve = new THREE.QuadraticBezierCurve3(
      startPoint,
      midPoint,
      endPoint,
    );

    // Generate points along the curve
    const points = curve.getPoints(20);

    // Create arrow point (for direction indication)
    const dirVector = new THREE.Vector3()
      .subVectors(endPoint, midPoint)
      .normalize();
    const arrowBase = new THREE.Vector3().lerpVectors(midPoint, endPoint, 0.7);

    // Points for small arrow
    const arrowLength = 1;
    const arrowWidth = 0.5;

    // Create perpendicular vector for arrow wings
    const up = new THREE.Vector3(0, 1, 0);
    const perpVector = new THREE.Vector3()
      .crossVectors(dirVector, up)
      .normalize()
      .multiplyScalar(arrowWidth);

    // Points for arrow shape
    const arrowTip = new THREE.Vector3()
      .copy(arrowBase)
      .add(dirVector.clone().multiplyScalar(arrowLength));
    const arrowLeft = new THREE.Vector3().copy(arrowBase).add(perpVector);
    const arrowRight = new THREE.Vector3().copy(arrowBase).sub(perpVector);

    const color = segment.color;

    return (
      <group castShadow={true}>
        <Line points={points} color={color} lineWidth={2} dashed={false} />

        <Line
          points={[arrowTip, arrowLeft, arrowBase, arrowRight, arrowTip]}
          color={color}
          lineWidth={2}
        />
      </group>
    );
  },
);

export const PathVisualization = memo(
  ({
    path,
    waypoints,
    pathIndex = 0,
  }: {
    path: Path;
    waypoints: ExtendedWaypoint[];
    pathIndex?: number;
  }) => {
    return (
      <group>
        {path.segments.map((segment) => (
          <PathSegment
            key={segment.id}
            segment={segment}
            waypoints={waypoints}
            pathIndex={pathIndex}
          />
        ))}
      </group>
    );
  },
);
