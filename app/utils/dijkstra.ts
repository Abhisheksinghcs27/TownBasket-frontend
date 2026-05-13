export type MapNode = { id: number; x: number; y: number; label?: string };
export type TrafficLevel = 'clear' | 'moderate' | 'heavy' | 'blocked';
export type Edge = { a: number; b: number; traffic: TrafficLevel };

export const TRAFFIC_COLOR: Record<TrafficLevel, string> = {
  clear: '#4CAF50',
  moderate: '#FF9800',
  heavy: '#F44336',
  blocked: '#9E9E9E',
};

export const TRAFFIC_WEIGHT: Record<TrafficLevel, number> = {
  clear: 1,
  moderate: 2,
  heavy: 4,
  blocked: 9999,
};

function euclidean(a: MapNode, b: MapNode) {
  return Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);
}

export function dijkstra(nodes: MapNode[], edges: Edge[], start: number, end: number): number[] {
  const n = nodes.length;
  const distances = new Array(n).fill(Infinity);
  const prev = new Array(n).fill(-1);
  const visited = new Set<number>();
  distances[start] = 0;

  for (let i = 0; i < n; i++) {
    let u = -1;
    for (let v = 0; v < n; v++) {
      if (!visited.has(v) && (u === -1 || distances[v] < distances[u])) u = v;
    }
    if (u === -1 || distances[u] === Infinity) break;
    visited.add(u);

    for (const edge of edges) {
      const neighbor = edge.a === u ? edge.b : edge.b === u ? edge.a : -1;
      if (neighbor === -1 || visited.has(neighbor)) continue;
      const w = euclidean(nodes[u], nodes[neighbor]) * TRAFFIC_WEIGHT[edge.traffic];
      if (distances[u] + w < distances[neighbor]) {
        distances[neighbor] = distances[u] + w;
        prev[neighbor] = u;
      }
    }
  }

  const path: number[] = [];
  let cur = end;
  while (cur !== -1) { path.unshift(cur); cur = prev[cur]; }
  return path[0] === start ? path : [];
}

// ── Map graph ──────────────────────────────────────────────
export const NODES: MapNode[] = [
  { id: 0,  x: 0.08, y: 0.88, label: 'Store' },
  { id: 1,  x: 0.20, y: 0.80 }, { id: 2,  x: 0.40, y: 0.80 },
  { id: 3,  x: 0.60, y: 0.80 }, { id: 4,  x: 0.80, y: 0.80 },
  { id: 5,  x: 0.20, y: 0.60 }, { id: 6,  x: 0.40, y: 0.60 },
  { id: 7,  x: 0.60, y: 0.60 }, { id: 8,  x: 0.80, y: 0.60 },
  { id: 9,  x: 0.20, y: 0.40 }, { id: 10, x: 0.40, y: 0.40 },
  { id: 11, x: 0.60, y: 0.40 }, { id: 12, x: 0.80, y: 0.40 },
  { id: 13, x: 0.20, y: 0.20 }, { id: 14, x: 0.40, y: 0.20 },
  { id: 15, x: 0.60, y: 0.20 }, { id: 16, x: 0.80, y: 0.20 },
  { id: 17, x: 0.88, y: 0.12, label: 'Home' },
];

export const EDGES: Edge[] = [
  // Store entry
  { a: 0, b: 1, traffic: 'clear' },
  // Row y=0.8
  { a: 1, b: 2, traffic: 'moderate' }, { a: 2, b: 3, traffic: 'clear' },
  { a: 3, b: 4, traffic: 'heavy' },
  // Row y=0.6
  { a: 5, b: 6, traffic: 'blocked' }, // BLOCKED
  { a: 6, b: 7, traffic: 'clear' },   { a: 7, b: 8, traffic: 'moderate' },
  // Row y=0.4
  { a: 9, b: 10, traffic: 'moderate' }, { a: 10, b: 11, traffic: 'clear' },
  { a: 11, b: 12, traffic: 'heavy' },
  // Row y=0.2
  { a: 13, b: 14, traffic: 'clear' }, { a: 14, b: 15, traffic: 'clear' },
  { a: 15, b: 16, traffic: 'moderate' },
  // Col x=0.2
  { a: 1, b: 5, traffic: 'clear' }, { a: 5, b: 9, traffic: 'heavy' },
  { a: 9, b: 13, traffic: 'clear' },
  // Col x=0.4
  { a: 2, b: 6, traffic: 'clear' }, { a: 6, b: 10, traffic: 'clear' },
  { a: 10, b: 14, traffic: 'moderate' },
  // Col x=0.6
  { a: 3, b: 7, traffic: 'moderate' }, { a: 7, b: 11, traffic: 'clear' },
  { a: 11, b: 15, traffic: 'clear' },
  // Col x=0.8
  { a: 4, b: 8, traffic: 'clear' }, { a: 8, b: 12, traffic: 'clear' },
  { a: 12, b: 16, traffic: 'clear' },
  // Home exit
  { a: 16, b: 17, traffic: 'clear' },
];
