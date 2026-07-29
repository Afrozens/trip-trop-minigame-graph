import { useRef, useCallback, useEffect } from 'react';
import type { Level, GameState } from '../types/game';
import { getSVGPoint } from '../utils/geometry';
import { isValidMove } from '../utils/graph';
import { GraphNodeComponent } from './GraphNode';
import { GraphEdgeComponent } from './GraphEdge';
import { ActivePath } from './ActivePath';

interface GameBoardProps {
  level: Level;
  state: GameState;
  onStartPath: (nodeId: string) => void;
  onMoveToNode: (nodeId: string, level: Level) => void;
  onEndPath: () => void;
  onResetLevel: () => void;
  onTriggerFailure: () => void;
  onBackToMenu: () => void;
}

export function GameBoard({
  level,
  state,
  onStartPath,
  onMoveToNode,
  onEndPath,
  onResetLevel,
  onTriggerFailure,
  onBackToMenu,
}: GameBoardProps) {
  const svgRef = useRef<SVGSVGElement>(null);

  const nodeMap = new Map(level.nodes.map((n) => [n.id, n]));

  // Determinar qué nodos han sido visitados en el path actual
  const visitedNodeIds = new Set(state.currentPath);

  // Nodo activo = último del path
  const activeNodeId = state.currentPath[state.currentPath.length - 1] ?? null;

  // Auto-reset en fallo
  useEffect(() => {
    if (state.isFailure) {
      const timer = setTimeout(() => {
        onResetLevel();
      }, 800);
      return () => clearTimeout(timer);
    }
  }, [state.isFailure, onResetLevel]);

  // Detectar fallo cuando se suelta el trazo y no es victoria
  useEffect(() => {
    if (!state.isDrawing && state.usedEdges.size > 0 && !state.isVictory && !state.isFailure) {
      if (state.usedEdges.size < level.edges.length) {
        onTriggerFailure();
      }
    }
  }, [state.isDrawing, state.usedEdges, state.isVictory, state.isFailure, level.edges.length, onTriggerFailure]);

  const handlePointerDown = useCallback(
    (nodeId: string) => {
      if (state.isVictory || state.isFailure) return;

      if (!state.isDrawing) {
        // Iniciar nuevo trazo desde este nodo
        onStartPath(nodeId);
      } else {
        // Ya estamos dibujando, verificar si es un movimiento válido
        const lastNode = state.currentPath[state.currentPath.length - 1];
        if (lastNode && lastNode !== nodeId) {
          const { valid, edgeId } = isValidMove(level.edges, state.usedEdges, lastNode, nodeId);
          if (valid && edgeId) {
            onMoveToNode(nodeId, level);
          }
        }
      }
    },
    [state.isDrawing, state.currentPath, state.usedEdges, state.isVictory, state.isFailure, onStartPath, onMoveToNode, level]
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<SVGSVGElement>) => {
      if (!state.isDrawing || !svgRef.current) return;

      const svgPoint = getSVGPoint(svgRef.current, e.clientX, e.clientY);

      // Encontrar el nodo más cercano dentro de umbral
      let closestNodeId: string | null = null;
      let minDist = Infinity;

      for (const node of level.nodes) {
        const dist = Math.sqrt((node.x - svgPoint.x) ** 2 + (node.y - svgPoint.y) ** 2);
        if (dist < 22 && dist < minDist) {
          minDist = dist;
          closestNodeId = node.id;
        }
      }

      if (closestNodeId && activeNodeId && closestNodeId !== activeNodeId) {
        const { valid, edgeId } = isValidMove(level.edges, state.usedEdges, activeNodeId, closestNodeId);
        if (valid && edgeId) {
          onMoveToNode(closestNodeId, level);
        }
      }
    },
    [state.isDrawing, activeNodeId, level, state.usedEdges, onMoveToNode]
  );

  const handlePointerUp = useCallback(() => {
    if (!state.isDrawing) return;
    onEndPath();
  }, [state.isDrawing, onEndPath]);

  return (
    <div>
      <div className="game-hud">
        <div className="hud-info">
          Nivel <span>{level.id + 1}</span>: {level.name}
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="retro-button" onClick={onResetLevel}>
            Reiniciar
          </button>
          <button className="retro-button" onClick={onBackToMenu}>
            Menu
          </button>
        </div>
      </div>

      <div className="board-container">
        <svg
          ref={svgRef}
          className="board-svg"
          viewBox="0 0 400 400"
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          style={{ touchAction: 'none' }}
        >
          {/* Aristas base */}
          {level.edges.map((edge) => (
            <GraphEdgeComponent
              key={edge.id}
              edge={edge}
              nodeMap={nodeMap}
              isUsed={state.usedEdges.has(edge.id)}
            />
          ))}

          {/* Camino activo */}
          <ActivePath pathNodeIds={state.currentPath} nodeMap={nodeMap} />

          {/* Nodos */}
          {level.nodes.map((node) => (
            <GraphNodeComponent
              key={node.id}
              node={node}
              isActive={node.id === activeNodeId}
              isVisited={visitedNodeIds.has(node.id)}
              onPointerDown={handlePointerDown}
            />
          ))}
        </svg>

        {/* Overlay de fallo */}
        {state.isFailure && (
          <div className="overlay failure">
            <h2 className="overlay-title">Fallido!</h2>
            <p className="overlay-message">No cubriste todas las lineas</p>
            <p className="overlay-message" style={{ fontSize: 14 }}>Reiniciando...</p>
          </div>
        )}
      </div>

      <div className="instructions">
        <strong>Progreso:</strong> {state.usedEdges.size} / {level.edges.length} lineas trazadas
      </div>
    </div>
  );
}
