import type { Level } from '../types/game';

interface LevelMenuProps {
  levels: Level[];
  completedLevels: Set<number>;
  currentLevel: number;
  allCompleted: boolean;
  onSelectLevel: (levelId: number) => void;
  onResetProgress: () => void;
}

export function LevelMenu({ levels, completedLevels, currentLevel, allCompleted, onSelectLevel, onResetProgress }: LevelMenuProps) {
  return (
    <div>
      <div className="game-header" style={{ borderBottom: 'none', marginBottom: 8 }}>
        <div style={{ width: '100%' }}>
          <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h1 className="game-title" style={{ margin: 0 }}>Trip-Trop</h1>
            <img  src="/psm.png" alt="Trip-Trop Logo" style={{ width: 100, height: 72, marginLeft: 8 }} />
          </div>
          <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <p className="game-subtitle">Puzzle de un solo trazo (Teoria de Grafos)</p>
            <p className="game-subtitle">Politecnico Santiago Mariño</p>
          </div>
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

      {allCompleted && (
        <div style={{ textAlign: 'center', margin: '20px 0' }}>
          <button className="retro-button primary" onClick={onResetProgress} style={{ fontSize: 22, padding: '12px 32px' }}>
            Reiniciar niveles, prueba de nuevo
          </button>
        </div>
      )}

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
