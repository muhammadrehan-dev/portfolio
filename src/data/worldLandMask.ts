// Simplified [longitude, latitude] polygons (degrees) for major landmasses.
// Produces a clean monochrome dotted-continent globe with transparent oceans.
const LAND_POLYGONS: Array<Array<[number, number]>> = [
  // North & Central America
  [
    [-168, 65], [-162, 70], [-140, 70], [-125, 71], [-110, 73], [-95, 74],
    [-82, 70], [-78, 62], [-64, 60], [-55, 52], [-60, 46], [-67, 45],
    [-70, 42], [-75, 35], [-81, 31], [-80, 25], [-83, 29], [-90, 29],
    [-97, 26], [-96, 19], [-90, 21], [-87, 21], [-88, 16], [-83, 15],
    [-83, 10], [-78, 8], [-80, 7], [-85, 10], [-92, 14], [-105, 19],
    [-110, 24], [-114, 31], [-117, 32], [-122, 37], [-124, 43], [-125, 49],
    [-132, 54], [-140, 59], [-152, 60], [-162, 55], [-166, 60],
  ],
  // Greenland
  [
    [-55, 60], [-44, 60], [-36, 65], [-22, 71], [-18, 77], [-28, 82],
    [-52, 82], [-68, 77], [-58, 72], [-53, 66],
  ],
  // South America
  [
    [-78, 9], [-72, 12], [-62, 10], [-50, 1], [-42, -3], [-35, -6],
    [-38, -13], [-40, -21], [-46, -24], [-52, -32], [-58, -38], [-64, -42],
    [-67, -50], [-68, -55], [-74, -52], [-74, -44], [-72, -35], [-71, -24],
    [-70, -18], [-77, -12], [-81, -5], [-79, 2],
  ],
  // UK & Ireland
  [
    [-10, 52], [-6, 55], [-5, 58], [-2, 58], [1, 53], [1, 51], [-5, 50], [-8, 52],
  ],
  // Continental Europe
  [
    [-9, 37], [-9, 43], [-2, 43], [-4, 48], [2, 51], [8, 54], [10, 57],
    [6, 60], [10, 64], [18, 69], [28, 71], [32, 69], [28, 60], [22, 59],
    [18, 55], [22, 55], [28, 60], [32, 55], [38, 47], [30, 46], [28, 41],
    [24, 38], [20, 39], [18, 41], [15, 38], [12, 42], [9, 44], [5, 43],
    [0, 39], [-5, 36],
  ],
  // Africa
  [
    [-17, 15], [-16, 21], [-12, 28], [-6, 35], [3, 37], [11, 37], [12, 33],
    [20, 32], [25, 32], [32, 31], [35, 27], [39, 20], [43, 12], [51, 12],
    [49, 4], [41, -2], [40, -11], [35, -20], [33, -26], [28, -33], [19, -35],
    [16, -28], [14, -22], [12, -15], [12, -6], [9, 4], [3, 6], [-8, 5],
    [-14, 9],
  ],
  // Madagascar
  [
    [44, -25], [47, -25], [50, -15], [49, -12], [44, -17],
  ],
  // Asia (Mainland + Arabian Peninsula + India + SE Asia)
  [
    [27, 41], [36, 37], [35, 31], [38, 22], [44, 13], [53, 16], [59, 22],
    [56, 26], [50, 29], [52, 26], [58, 25], [66, 25], [70, 22], [73, 17],
    [77, 8], [80, 13], [86, 20], [91, 22], [94, 18], [98, 15], [100, 8],
    [104, 2], [104, 10], [109, 13], [108, 21], [115, 22], [121, 25], [122, 31],
    [119, 36], [122, 39], [126, 35], [129, 36], [130, 42], [136, 44], [141, 52],
    [140, 58], [150, 60], [162, 60], [174, 65], [178, 67], [160, 70], [135, 72],
    [105, 76], [85, 73], [68, 70], [58, 69], [44, 67], [34, 68], [32, 60],
    [35, 50], [39, 47], [41, 42], [35, 41],
  ],
  // Japan
  [
    [130, 31], [135, 34], [140, 36], [142, 41], [145, 44], [140, 43],
    [138, 37], [132, 34],
  ],
  // Borneo / Sumatra / Java / Philippines highlights
  [
    [95, 5], [100, 1], [106, -6], [114, -8], [105, -6], [98, 2],
  ],
  [
    [109, -3], [117, -3], [118, 5], [115, 6], [110, 2],
  ],
  [
    [120, 14], [123, 18], [126, 8], [122, 7],
  ],
  // Australia
  [
    [114, -22], [122, -17], [130, -12], [136, -12], [137, -15], [142, -11],
    [146, -18], [153, -26], [151, -34], [146, -39], [138, -36], [131, -32],
    [122, -34], [115, -34], [114, -27],
  ],
  // New Zealand
  [
    [167, -46], [173, -41], [178, -37], [174, -35], [172, -42], [166, -45],
  ],
  // Antarctica rim
  [
    [-180, -72], [-120, -73], [-60, -66], [-45, -75], [0, -70],
    [60, -68], [120, -67], [170, -72], [180, -72], [180, -90], [-180, -90],
  ],
];

function pointInPolygon(lon: number, lat: number, poly: Array<[number, number]>): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0];
    const yi = poly[i][1];
    const xj = poly[j][0];
    const yj = poly[j][1];

    const intersect =
      yi > lat !== yj > lat &&
      lon < ((xj - xi) * (lat - yi)) / (yj - yi + 1e-12) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

export function isLandCoordinate(lat: number, lon: number): boolean {
  for (let i = 0; i < LAND_POLYGONS.length; i++) {
    if (pointInPolygon(lon, lat, LAND_POLYGONS[i])) return true;
  }
  return false;
}

/**
 * Generates evenly distributed 3D points across Earth's continents using a
 * Fibonacci sphere lattice filtered by land polygons (oceans stay open space).
 */
export function generateLandDotPositions(
  radius: number,
  sampleCount = 4600
): Float32Array {
  const coords: number[] = [];
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));

  for (let i = 0; i < sampleCount; i++) {
    const yNorm = 1 - (i / (sampleCount - 1)) * 2; // +1 to -1
    const rAtY = Math.sqrt(Math.max(0, 1 - yNorm * yNorm));
    const theta = goldenAngle * i;

    const xNorm = Math.cos(theta) * rAtY;
    const zNorm = Math.sin(theta) * rAtY;

    const lat = Math.asin(yNorm) * (180 / Math.PI);
    // Map sphere angle to standard [-180, 180] longitude
    const lon = Math.atan2(zNorm, xNorm) * (180 / Math.PI);

    if (isLandCoordinate(lat, lon)) {
      coords.push(xNorm * radius, yNorm * radius, zNorm * radius);
    }
  }

  return new Float32Array(coords);
}
