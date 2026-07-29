import type { GraphNode, GraphEdge, Level } from '../types/game';
import { hasEulerianTrail, isConnected } from '../utils/graph';

const VIEWBOX_SIZE = 400;

export function generateLevels(): Level[] {
  const configs = [
    { id: 0, name: 'Colina Verde', gridW: 3, gridH: 2, extraEdges: 0 },
    { id: 1, name: 'Cueva Circular', gridW: 3, gridH: 3, extraEdges: 2 },
    { id: 2, name: 'Sendero del Bosque', gridW: 4, gridH: 3, extraEdges: 4 },
    { id: 3, name: 'Paso de Montaña', gridW: 4, gridH: 4, extraEdges: 6 },
    { id: 4, name: 'Guarida del Dragón', gridW: 5, gridH: 4, extraEdges: 10 },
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
    edges = generateEulerianGraph(nodes, cfg.gridW, cfg.gridH, cfg.extraEdges);

    nodes = nodes.map((n) => ({
      ...n,
      x: clamp(n.x + (Math.random() - 0.5) * 25, 20, VIEWBOX_SIZE - 20),
      y: clamp(n.y + (Math.random() - 0.5) * 25, 20, VIEWBOX_SIZE - 20),
    }));

    attempts++;
  } while ((!hasEulerianTrail(edges, nodes) || !isConnected({ id: cfg.id, name: cfg.name, nodes, edges })) && attempts < 100);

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
 * Genera un grafo Euleriano determinístico usando:
 * 1. Árbol de expansión (DFS) para conectar todos los nodos
 * 2. Pareo de nodos de grado impar para lograr 0 o 2 impares
 * 3. Aristas extras en pares que preservan la paridad Euleriana
 */
function generateEulerianGraph(nodes: GraphNode[], w: number, h: number, extraEdges: number): GraphEdge[] {
  const edges: GraphEdge[] = [];
  const added = new Set<string>();
  const adj = new Map<string, Set<string>>();
  for (const n of nodes) adj.set(n.id, new Set());

  const edgeKey = (a: string, b: string) => [a, b].sort().join('-');

  const tryAddEdge = (from: string, to: string): boolean => {
    const key = edgeKey(from, to);
    if (added.has(key)) return false;
    added.add(key);
    edges.push({ id: `e${edges.length}`, from, to });
    adj.get(from)?.add(to);
    adj.get(to)?.add(from);
    return true;
  };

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

  const getDegree = (nodeId: string): number => adj.get(nodeId)?.size || 0;

  const isNearby = (a: string, b: string): boolean => {
    const na = nodes.find((n) => n.id === a)!;
    const nb = nodes.find((n) => n.id === b)!;
    return Math.abs(na.x - nb.x) <= VIEWBOX_SIZE / w + 30
        && Math.abs(na.y - nb.y) <= VIEWBOX_SIZE / h + 30;
  };

  // 1. Árbol de expansión (DFS) para conectar todos los nodos
  const visited = new Set<string>();
  const dfs = (nodeId: string) => {
    visited.add(nodeId);
    const neighbors = getNeighbors(nodeId);
    for (let i = neighbors.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [neighbors[i], neighbors[j]] = [neighbors[j], neighbors[i]];
    }
    for (const nb of neighbors) {
      if (!visited.has(nb)) {
        tryAddEdge(nodeId, nb);
        dfs(nb);
      }
    }
  };
  dfs(nodes[0].id);

  // 2. Parear nodos de grado impar hasta tener 0 o 2
  let oddNodes = nodes.filter((n) => getDegree(n.id) % 2 !== 0).map((n) => n.id);
  let pairAttempts = 0;
  while (oddNodes.length > 2 && pairAttempts < 500) {
    pairAttempts++;
    const a = oddNodes[Math.floor(Math.random() * oddNodes.length)];
    const b = oddNodes[Math.floor(Math.random() * oddNodes.length)];
    if (a !== b && isNearby(a, b) && tryAddEdge(a, b)) {
      oddNodes = nodes.filter((n) => getDegree(n.id) % 2 !== 0).map((n) => n.id);
    }
  }

  // 3. Aristas extras preservando Euleriano
  let extraAdded = 0;
  let extraAttempts = 0;
  while (extraAdded < extraEdges && extraAttempts < 2000) {
    extraAttempts++;
    const currentOdd = nodes.filter((n) => getDegree(n.id) % 2 !== 0).map((n) => n.id);
    const currentEven = nodes.filter((n) => getDegree(n.id) % 2 === 0).map((n) => n.id);

    if (currentOdd.length === 2) {
      // Modo Eulerian trail: agregar arista odd-even (mantiene 2 impares)
      const odd = currentOdd[Math.floor(Math.random() * currentOdd.length)];
      const even = currentEven[Math.floor(Math.random() * currentEven.length)];
      if (odd !== even && isNearby(odd, even) && tryAddEdge(odd, even)) {
        extraAdded++;
      }
    } else if (currentOdd.length === 0) {
      // Modo Eulerian circuit: agregar par even-even + odd-odd
      const a = currentEven[Math.floor(Math.random() * currentEven.length)];
      const b = currentEven[Math.floor(Math.random() * currentEven.length)];
      if (a === b || !isNearby(a, b) || !tryAddEdge(a, b)) continue;

      const newOdd = nodes.filter((n) => getDegree(n.id) % 2 !== 0).map((n) => n.id);
      if (newOdd.length === 2 && tryAddEdge(newOdd[0], newOdd[1])) {
        extraAdded += 2;
      } else {
        const key = edgeKey(a, b);
        added.delete(key);
        edges.pop();
        adj.get(a)?.delete(b);
        adj.get(b)?.delete(a);
      }
    } else {
      break;
    }
  }

  return edges;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}
