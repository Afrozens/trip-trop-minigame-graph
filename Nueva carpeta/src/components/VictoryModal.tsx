interface VictoryModalProps {
  levelName: string;
  onNext: () => void;
  onMenu: () => void;
}

export function VictoryModal({ levelName, onNext, onMenu }: VictoryModalProps) {
  return (
    <div className="overlay victory">
      <h2 className="overlay-title">Nivel Completado!</h2>
      <p className="overlay-message">{levelName} completado</p>
      <div style={{ display: 'flex', gap: 12 }}>
        <button className="retro-button primary" onClick={onNext}>
          Siguiente Nivel
        </button>
        <button className="retro-button" onClick={onMenu}>
          Seleccionar Nivel
        </button>
      </div>
    </div>
  );
}
