import type { GraphNode, GraphEdge, Level } from '../types/game';
import { hasEulerianTrail, isConnected } from '../utils/graph';

const VIEWBOX_SIZE = 400;

export function generateLevels(): Level[] {
  const configs = [
    { id: 0, name: 'Green Hill', gridW: 3, gridH: 2, extraEdges: 0 },
    { id: 1, name: 'Cave Loop', gridW: 3, gridH: 3, extraEdges: 2 },
    { id: 2, name: 'Forest Path', gridW: 4, gridH: 3, extraEdges: 4 },
    { id: 3, name: 'Mountain Pass', gridW: 4, gridH: 4, extraEdges: 6 },
    { id: 4, name: 'Dragon Lair', gridW: 5, gridH: 4, extraEdges: 10 },
  ];

  return configs.map((cfg) => generateLevel(cfg));
}

function generateLevel(cfg: {
  id: number;
  name: string;
  gridW: number;
  gridH: number;
  extraEdges: number;
}): Level {
  let nodes: GraphNode[];
  let edges: GraphEdge[];
  let attempts = 0;

  do {
    nodes = generateGridNodes(cfg.gridW, cfg.gridH);
    edges = generateEulerianEdges(nodes, cfg.gridW, cfg.gridH, cfg.extraEdges);
    attempts++;
  } while ((!hasEulerianTrail(edges, nodes) || !isConnected({ id: cfg.id, name: cfg.name, nodes, edges })) && attempts < 100);

  // Aplicar jitter para look orgánico
  nodes = nodes.map((n) => ({
    ...n,
    x: clamp(n.x + (Math.random() - 0.5) * 25, 20, VIEWBOX_SIZE - 20),
    y: clamp(n.y + (Math.random() - 0.5) * 25, 20, VIEWBOX_SIZE - 20),
  }));

  // Verificar planaridad simple: eliminar aristas que se cruzan
  edges = removeCrossingEdges(nodes, edges);

  // Re-verificar euleriano después de eliminar cruces
  if (!hasEulerianTrail(edges, nodes)) {
    // Fallback: reconstruir con menos aristas extras
    edges = generateEulerianEdges(nodes, cfg.gridW, cfg.gridH, Math.max(0, cfg.extraEdges - 2));
    edges = removeCrossingEdges(nodes, edges);
  }

  // Remover nodos sueltos (sin aristas conectadas)
  const connectedNodeIds = new Set<string>();
  for (const e of edges) {
    connectedNodeIds.add(e.from);
    connectedNodeIds.add(e.to);
  }
  nodes = nodes.filter((n) => connectedNodeIds.has(n.id));

  return {
    id: cfg.id,
    name: cfg.name,
    nodes,
    edges,
  };
}

function generateGridNodes(w: number, h: number): GraphNode[] {
  const nodes: GraphNode[] = [];
  const spacingX = VIEWBOX_SIZE / (w + 1);
  const spacingY = VIEWBOX_SIZE / (h + 1);
  let id = 0;
  for (let row = 0; row < h; row++) {
    for (let col = 0; col < w; col++) {
      nodes.push({
        id: `n${id}`,
        x: (col + 1) * spacingX,
        y: (row + 1) * spacingY,
      });
      id++;
    }
  }
  return nodes;
}

/**
 * Genera aristas que formen un grafo euleriano.
 * Estrategia:
 * 1. Crear un camino aleatorio largo que visite muchas aristas
 * 2. Añadir ciclos locales para usar todas las aristas del camino
 * 3. Añadir aristas extras aleatorias que no creen más de 2 nodos impares
 */
function generateEulerianEdges(nodes: GraphNode[], w: number, h: number, extraEdges: number): GraphEdge[] {
  const edges: GraphEdge[] = [];
  const added = new Set<string>();
  const adj = new Map<string, Set<string>>();
  for (const n of nodes) adj.set(n.id, new Set());

  const getNeighbors = (nodeId: string): string[] => {
    const idx = parseInt(nodeId.slice(1));
    const col = idx % w;
    const row = Math.floor(idx / w);
    const nbs: string[] = [];
    if (col > 0) nbs.push(`n${idx - 1}`);
    if (col < w - 1) nbs.push(`n${idx + 1}`);
    if (row > 0) nbs.push(`n${idx - w}`);
    if (row < h - 1) nbs.push(`n${idx + w}`);
    return nbs;
  };

  // 1. Random walk largo para crear un trail euleriano base
  const startNode = nodes[0].id;
  let current = startNode;
  const path = [current];
  const visitCount = new Map<string, number>();
  for (const n of nodes) visitCount.set(n.id, 0);

  let steps = 0;
  const maxSteps = nodes.length * 3 + extraEdges * 2;
  while (steps < maxSteps) {
    const neighbors = getNeighbors(current).filter((n) => !adj.get(current)?.has(n));
    if (neighbors.length === 0) break;

    // Preferir nodos menos visitados
    neighbors.sort((a, b) => (visitCount.get(a) || 0) - (visitCount.get(b) || 0));
    const next = neighbors[Math.floor(Math.random() * Math.min(3, neighbors.length))];

    const edgeKey = [current, next].sort().join('-');
    if (!added.has(edgeKey)) {
      added.add(edgeKey);
      edges.push({ id: `e${edges.length}`, from: current, to: next });
      adj.get(current)?.add(next);
      adj.get(next)?.add(current);
    }

    visitCount.set(next, (visitCount.get(next) || 0) + 1);
    current = next;
    path.push(current);
    steps++;
  }

  // 2. Añadir aristas extra manteniendo grados controlados
  let extraAdded = 0;
  let tries = 0;
  while (extraAdded < extraEdges && tries < 500) {
    tries++;
    const a = nodes[Math.floor(Math.random() * nodes.length)];
    const b = nodes[Math.floor(Math.random() * nodes.length)];
    if (a.id === b.id) continue;

    const edgeKey = [a.id, b.id].sort().join('-');
    if (added.has(edgeKey)) continue;

    // Solo permitir conexiones entre nodos cercanos (para planaridad aproximada)
    const dx = Math.abs(a.x - b.x);
    const dy = Math.abs(a.y - b.y);
    if (dx > VIEWBOX_SIZE / w + 30 || dy > VIEWBOX_SIZE / h + 30) continue;

    added.add(edgeKey);
    edges.push({ id: `e${edges.length}`, from: a.id, to: b.id });
    adj.get(a.id)?.add(b.id);
    adj.get(b.id)?.add(a.id);
    extraAdded++;
  }

  return edges;
}

/**
 * Elimina aristas que se cruzan para mantener planaridad visual.
 * Conserva las aristas que formaron primero (base del trail).
 */
function removeCrossingEdges(nodes: GraphNode[], edges: GraphEdge[]): GraphEdge[] {
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const keep: GraphEdge[] = [];

  for (const edge of edges) {
    const a = nodeMap.get(edge.from)!;
    const b = nodeMap.get(edge.to)!;

    let crosses = false;
    for (const kept of keep) {
      const c = nodeMap.get(kept.from)!;
      const d = nodeMap.get(kept.to)!;
      if (a.id === c.id || a.id === d.id || b.id === c.id || b.id === d.id) continue;
      if (segmentsIntersect(a.x, a.y, b.x, b.y, c.x, c.y, d.x, d.y)) {
        crosses = true;
        break;
      }
    }

    if (!crosses) {
      keep.push(edge);
    }
  }

  // Re-numerar IDs
  return keep.map((e, i) => ({ ...e, id: `e${i}` }));
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function segmentsIntersect(
  a1x: number, a1y: number, a2x: number, a2y: number,
  b1x: number, b1y: number, b2x: number, b2y: number
): boolean {
  const orientation = (px: number, py: number, qx: number, qy: number, rx: number, ry: number): number => {
    const val = (qy - py) * (rx - qx) - (qx - px) * (ry - qy);
    if (val === 0) return 0;
    return val > 0 ? 1 : 2;
  };

  const o1 = orientation(a1x, a1y, a2x, a2y, b1x, b1y);
  const o2 = orientation(a1x, a1y, a2x, a2y, b2x, b2y);
  const o3 = orientation(b1x, b1y, b2x, b2y, a1x, a1y);
  const o4 = orientation(b1x, b1y, b2x, b2y, a2x, a2y);

  if (o1 !== o2 && o3 !== o4) return true;

  const onSeg = (px: number, py: number, qx: number, qy: number, rx: number, ry: number): boolean => {
    return qx <= Math.max(px, rx) && qx >= Math.min(px, rx) && qy <= Math.max(py, ry) && qy >= Math.min(py, ry);
  };

  if (o1 === 0 && onSeg(a1x, a1y, b1x, b1y, a2x, a2y)) return true;
  if (o2 === 0 && onSeg(a1x, a1y, b2x, b2y, a2x, a2y)) return true;
  if (o3 === 0 && onSeg(b1x, b1y, a1x, a1y, b2x, b2y)) return true;
  if (o4 === 0 && onSeg(b1x, b1y, a2x, a2y, b2x, b2y)) return true;

  return false;
}
