import { useReducer, useEffect, useCallback } from 'react';
import type { GameState, GameAction, Level, GameProgress } from '../types/game';
import { isValidMove, checkVictory } from '../utils/graph';
import { loadProgress, saveProgress } from '../utils/storage';

const INITIAL_STATE: GameState = {
  currentLevel: 0,
  completedLevels: new Set(),
  currentPath: [],
  usedEdges: new Set(),
  isDrawing: false,
  isVictory: false,
  isFailure: false,
};

function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'START_PATH': {
      return {
        ...state,
        isDrawing: true,
        currentPath: [action.nodeId],
        usedEdges: new Set(),
        isVictory: false,
        isFailure: false,
      };
    }

    case 'MOVE_TO_NODE': {
      if (!state.isDrawing) return state;
      const lastNode = state.currentPath[state.currentPath.length - 1];
      if (lastNode === action.nodeId) return state;

      return {
        ...state,
        currentPath: [...state.currentPath, action.nodeId],
        usedEdges: new Set(state.usedEdges).add(action.edgeId),
      };
    }

    case 'END_PATH': {
      return {
        ...state,
        isDrawing: false,
      };
    }

    case 'VICTORY': {
      const newCompleted = new Set(state.completedLevels);
      newCompleted.add(state.currentLevel);
      return {
        ...state,
        isDrawing: false,
        isVictory: true,
        completedLevels: newCompleted,
      };
    }

    case 'FAILURE': {
      return {
        ...state,
        isDrawing: false,
        isFailure: true,
      };
    }

    case 'RESET_LEVEL': {
      return {
        ...state,
        currentPath: [],
        usedEdges: new Set(),
        isDrawing: false,
        isVictory: false,
        isFailure: false,
      };
    }

    case 'SELECT_LEVEL': {
      return {
        ...state,
        currentLevel: action.levelId,
        currentPath: [],
        usedEdges: new Set(),
        isDrawing: false,
        isVictory: false,
        isFailure: false,
      };
    }

    case 'CLEAR_FAILURE': {
      return {
        ...state,
        isFailure: false,
      };
    }

    case 'LOAD_PROGRESS': {
      return {
        ...state,
        completedLevels: new Set(action.progress.completedLevels),
        currentLevel: action.progress.currentLevel,
      };
    }

    default:
      return state;
  }
}

/**
 * Hook principal de estado del juego.
 * Maneja la lógica del trazo, validación de victoria, y persistencia.
 */
export function useGameState() {
  const [state, dispatch] = useReducer(gameReducer, INITIAL_STATE);

  // Cargar progreso al montar
  useEffect(() => {
    const progress = loadProgress();
    if (progress) {
      dispatch({ type: 'LOAD_PROGRESS', progress });
    }
  }, []);

  // Guardar progreso cuando cambian niveles completados
  useEffect(() => {
    const progress: GameProgress = {
      completedLevels: Array.from(state.completedLevels),
      currentLevel: state.currentLevel,
    };
    saveProgress(progress);
  }, [state.completedLevels, state.currentLevel]);

  const startPath = useCallback((nodeId: string) => {
    dispatch({ type: 'START_PATH', nodeId });
  }, []);

  const moveToNode = useCallback(
    (nodeId: string, level: Level) => {
      const lastNode = state.currentPath[state.currentPath.length - 1];
      if (!lastNode) return;

      const { valid, edgeId } = isValidMove(level.edges, state.usedEdges, lastNode, nodeId);
      if (valid && edgeId) {
        dispatch({ type: 'MOVE_TO_NODE', nodeId, edgeId });

        // Verificar victoria inmediatamente
        const newUsed = new Set(state.usedEdges);
        newUsed.add(edgeId);
        if (checkVictory(level, newUsed)) {
          setTimeout(() => dispatch({ type: 'VICTORY' }), 100);
        }
      }
    },
    [state.currentPath, state.usedEdges]
  );

  const endPath = useCallback(() => {
    dispatch({ type: 'END_PATH' });
  }, []);

  const resetLevel = useCallback(() => {
    dispatch({ type: 'RESET_LEVEL' });
  }, []);

  const selectLevel = useCallback((levelId: number) => {
    dispatch({ type: 'SELECT_LEVEL', levelId });
  }, []);

  const clearFailure = useCallback(() => {
    dispatch({ type: 'CLEAR_FAILURE' });
  }, []);

  const triggerFailure = useCallback(() => {
    dispatch({ type: 'FAILURE' });
  }, []);

  const resetProgress = useCallback(() => {
    dispatch({ type: 'SELECT_LEVEL', levelId: 0 });
    dispatch({ type: 'LOAD_PROGRESS', progress: { completedLevels: [], currentLevel: 0 } });
  }, []);

  return {
    state,
    startPath,
    moveToNode,
    endPath,
    resetLevel,
    selectLevel,
    clearFailure,
    triggerFailure,
    resetProgress,
  };
}
