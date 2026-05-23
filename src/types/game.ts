/**
 * Tipos base para el juego de Camino Euleriano
 * Modela grafos planares embebidos en 2D
 */

export interface GraphNode {
  id: string;
  x: number; // Coordenada relativa 0-100 (o 0-1)
  y: number;
}

export interface GraphEdge {
  id: string;
  from: string;
  to: string;
}

export interface Level {
  id: number;
  name: string;
  nodes: GraphNode[];
  edges: GraphEdge[];
}

export interface GameProgress {
  completedLevels: number[];
  currentLevel: number;
}

export interface GameState {
  currentLevel: number;
  completedLevels: Set<number>;
  // Estado durante un trazo
  currentPath: string[];      // IDs de nodos visitados en orden
  usedEdges: Set<string>;     // IDs de aristas ya trazadas
  isDrawing: boolean;
  isVictory: boolean;
  isFailure: boolean;
}

export type GameAction =
  | { type: 'START_PATH'; nodeId: string }
  | { type: 'MOVE_TO_NODE'; nodeId: string; edgeId: string }
  | { type: 'END_PATH' }
  | { type: 'VICTORY' }
  | { type: 'FAILURE' }
  | { type: 'RESET_LEVEL' }
  | { type: 'SELECT_LEVEL'; levelId: number }
  | { type: 'CLEAR_FAILURE' }
  | { type: 'LOAD_PROGRESS'; progress: GameProgress };
