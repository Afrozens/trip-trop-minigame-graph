import type { Level } from '../types/game';

interface LevelMenuProps {
  levels: Level[];
  completedLevels: Set<number>;
  currentLevel: number;
  onSelectLevel: (levelId: number) => void;
}

export function LevelMenu({ levels, completedLevels, currentLevel, onSelectLevel }: LevelMenuProps) {
  return (
    <div>
      <div className="game-header" style={{ borderBottom: 'none', marginBottom: 8 }}>
        <div>
          <h1 className="game-title" style={{ margin: 0 }}>Trip-Trop</h1>
          <p className="game-subtitle">Puzzle de un solo trazo</p>
        </div>
      </div>

      <div style={{ marginBottom: 16, color: 'var(--retro-dim)', fontSize: 18 }}>
        Selecciona un nivel:
      </div>

      <div className="level-menu">
        {levels.map((level) => {
          const isCompleted = completedLevels.has(level.id);
          const isLocked = level.id > 0 && !completedLevels.has(level.id - 1) && level.id !== currentLevel;
          const isCurrent = level.id === currentLevel;

          return (
            <div
              key={level.id}
              className={`level-card ${isCompleted ? 'completed' : ''} ${isLocked ? 'locked' : ''}`}
              onClick={() => {
                if (!isLocked) onSelectLevel(level.id);
              }}
            >
              <div className="level-number">{level.id + 1}</div>
              <div className="level-name">{level.name}</div>
              <div className="level-status">
                {isCompleted ? '★ COMPLETADO' : isLocked ? '🔒 BLOQUEADO' : isCurrent ? '▶ JUGAR' : '○ ABIERTO'}
              </div>
            </div>
          );
        })}
      </div>

      <div className="instructions">
        <strong>Como jugar:</strong><br />
        • Arrastra de un punto a otro siguiendo las lineas.<br />
        • Cada linea solo se puede usar una vez.<br />
        • Cubre todas las lineas para ganar!<br />
        • Si sueltas el dedo o el mouse antes de terminar, el nivel se reinicia.
      </div>
    </div>
  );
}
