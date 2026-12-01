import type { IsoCell } from "./isometricProjection";
export const roadCellKey = (cell: IsoCell) => `${cell.column}:${cell.row}`;
/** Reachable roads only. Prefer least-visited destinations, including dead ends. */
export function festivalRoadRoute(roads: readonly IsoCell[], start: IsoCell, visits: ReadonlyMap<string, number>, random = Math.random): IsoCell[] {
  const available = new Map(roads.map(cell => [roadCellKey(cell), cell]));
  const root = roadCellKey(start);
  if (!available.has(root)) return [];
  const parents = new Map<string, string | null>([[root, null]]);
  const queue = [start];
  for (let i = 0; i < queue.length; i++) {
    const cell = queue[i];
    for (const [dc, dr] of [[1,0],[-1,0],[0,1],[0,-1]]) {
      const key = roadCellKey({ column: cell.column + dc, row: cell.row + dr });
      if (available.has(key) && !parents.has(key)) { parents.set(key, roadCellKey(cell)); queue.push(available.get(key)!); }
    }
  }
  const candidates = queue.slice(1);
  if (!candidates.length) return [];
  const minimum = Math.min(...candidates.map(cell => visits.get(roadCellKey(cell)) ?? 0));
  const leastVisited = candidates.filter(cell => (visits.get(roadCellKey(cell)) ?? 0) === minimum);
  let key: string | null = roadCellKey(leastVisited[Math.min(leastVisited.length - 1, Math.floor(random() * leastVisited.length))]);
  const route: IsoCell[] = [];
  while (key && key !== root) { route.push(available.get(key)!); key = parents.get(key) ?? null; }
  return route.reverse();
}
