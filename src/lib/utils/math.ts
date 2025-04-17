import { Vector3 } from "three";
import { inverse } from "ml-matrix";

type Point2D = { x: number; y: number };
type LatLng = { lat: number; lng: number };
export type LatLngPoint = { lat: number; lng: number; alt: number };

const HOMOGRAPHY_MAP = [
  [-0.00059492134838132, -0.0006831571691400287, 0.3695145207567389],
  [-0.0014957516089465221, -0.0017173773350586858, 0.9290364247780373],
  [-0.000029874251464124746, -0.000034302393646093964, 0.018556158641301206],
];

const INV_HOMOGRAPHY_MAP = inverse(HOMOGRAPHY_MAP).to2DArray();

function applyHomography(H: number[][], point: Point2D): LatLng {
  const { x, y } = point;
  const denom = H[2][0] * x + H[2][1] * y + H[2][2];
  const lng = (H[0][0] * x + H[0][1] * y + H[0][2]) / denom;
  const lat = (H[1][0] * x + H[1][1] * y + H[1][2]) / denom;

  return { lat, lng };
}

function applyHomographyInverse(H: number[][], point: LatLng): Point2D {
  const { lat, lng } = point;
  const denom = H[2][0] * lng + H[2][1] * lat + H[2][2];
  const x = (H[0][0] * lng + H[0][1] * lat + H[0][2]) / denom;
  const y = (H[1][0] * lng + H[1][1] * lat + H[1][2]) / denom;

  return { x, y };
}

export function convertXYToGPS(point: Point2D | Vector3): LatLng {
  return applyHomography(HOMOGRAPHY_MAP, { x: point.x, y: point.y });
}

export function convertGPSToXY(gps: LatLng | LatLngPoint): Point2D {
  return applyHomographyInverse(INV_HOMOGRAPHY_MAP, {
    lat: gps.lat,
    lng: gps.lng,
  });
}

//   const H = [
//     { x: 2278, y: 1130 },
//     { x: 3167, y: 1295 },
//     { x: 2263, y: 2470 },
//     { x: 2855, y: 2732 },
//   ].map((p) => applyHomography(HOMOGRAPHY_MATRIX, p));
//   console.log(H);
//
//   const NEW_H = computeHomography(
//     [
//       {
//         x: -6.468686410598096,
//         y: 27.437200232473714,
//       },
//       {
//         x: -6.440866925221762,
//         y: 7.294246968795363,
//       },
//       {
//         x: 23.036507389772716,
//         y: 19.464767419454247,
//       },
//       {
//         x: 24.465522021723793,
//         y: 7.631003255710681,
//       },
//     ],
//     [
//       {
//         lat: 50.066246785155066,
//         lng: 19.91319060517689,
//       },
//       {
//         lat: 50.06623061126431,
//         lng: 19.91328536737227,
//       },
//       {
//         lat: 50.06613707956504,
//         lng: 19.91318003990199,
//       },
//       {
//         lat: 50.0661245177454,
//         lng: 19.91323650579667,
//       },
//     ],
//   );
//   console.log(NEW_H);
