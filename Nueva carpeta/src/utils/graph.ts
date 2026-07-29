import type { GraphEdge, GraphNode, Level } from '../types/game';

/**
 * Construye un mapa de adyacencia desde una lista de aristas
 */
export function buildAdjacencyMap(edges: GraphEdge[], nodes: GraphNode[]): Map<string, string[]> {
  const adj = new Map<string, string[]>();
  for (const node of nodes) {
    adj.set(node.id, []);
  }
  for (const edge of edges) {
    adj.get(edge.from)?.push(edge.to);
    adj.get(edge.to)?.push(edge.from);
  }
  return adj;
}

/**
 * Calcula el grado de cada nodo
 */
export function getNodeDegrees(edges: GraphEdge[], nodes: GraphNode[]): Map<string, number> {
  const degrees = new Map<string, number>();
  for (const node of nodes) {
    degrees.set(node.id, 0);
  }
  for (const edge of edges) {
    degrees.set(edge.from, (degrees.get(edge.from) || 0) + 1);
    degrees.set(edge.to, (degrees.get(edge.to) || 0) + 1);
  }
  return degrees;
}

/**
 * Verifica si un grafo tiene un camino euleriano (0 o 2 nodos de grado impar)
 */
export function hasEulerianTrail(edges: GraphEdge[], nodes: GraphNode[]): boolean {
  const degrees = getNodeDegrees(edges, nodes);
  let oddCount = 0;
  for (const deg of degrees.values()) {
    if (deg % 2 !== 0) oddCount++;
  }
  return oddCount === 0 || oddCount === 2;
}

/**
 * Verifica si el grafo es conexo (todos los nodos con grado > 0 están conectados)
 */
export function isConnected(level: Level): boolean {
  const adj = buildAdjacencyMap(level.edges, level.nodes);
  const nonIsolated = level.nodes.filter((n) => (adj.get(n.id)?.length || 0) > 0);
  if (nonIsolated.length === 0) return true;

  const visited = new Set<string>();
  const stack = [nonIsolated[0].id];
  while (stack.length > 0) {
    const curr = stack.pop()!;
    if (visited.has(curr)) continue;
    visited.add(curr);
    for (const neighbor of adj.get(curr) || []) {
      if (!visited.has(neighbor)) stack.push(neighbor);
    }
  }

  return visited.size === nonIsolated.length;
}

/**
 * Encuentra el ID de la arista entre dos nodos
 */
export function findEdgeId(edges: GraphEdge[], from: string, to: string): string | null {
  for (const edge of edges) {
    if ((edge.from === from && edge.to === to) || (edge.from === to && edge.to === from)) {
      return edge.id;
    }
  }
  return null;
}

/**
 * Valida si un movimiento de un nodo a otro es legal
 * - Debe existir una arista entre ellos
 * - Esa arista no debe haber sido usada ya
 */
export function isValidMove(
  edges: GraphEdge[],
  usedEdges: Set<string>,
  fromNodeId: string,
  toNodeId: string
): { valid: boolean; edgeId: string | null } {
  const edgeId = findEdgeId(edges, fromNodeId, toNodeId);
  if (!edgeId) return { valid: false, edgeId: null };
  if (usedEdges.has(edgeId)) return { valid: false, edgeId };
  return { valid: true, edgeId };
}

/**
 * Verifica victoria: todas las aristas del nivel fueron usadas
 */
export function checkVictory(level: Level, usedEdges: Set<string>): boolean {
  return usedEdges.size === level.edges.length;
}
