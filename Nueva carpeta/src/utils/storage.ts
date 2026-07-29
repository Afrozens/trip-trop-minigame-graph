import type { GameProgress } from '../types/game';

const STORAGE_KEY = 'trip-trop-progress';

/**
 * Carga el progreso desde localStorage
 */
export function loadProgress(): GameProgress | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return {
      completedLevels: Array.isArray(parsed.completedLevels) ? parsed.completedLevels : [],
      currentLevel: typeof parsed.currentLevel === 'number' ? parsed.currentLevel : 0,
    };
  } catch {
    return null;
  }
}

/**
 * Guarda el progreso en localStorage
 */
export function saveProgress(progress: GameProgress): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Silenciar errores de localStorage (modo privado, etc.)
  }
}

/**
 * Resetea todo el progreso
 */
export function clearProgress(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // noop
  }
}
