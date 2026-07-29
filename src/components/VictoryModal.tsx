import { useEffect } from 'react';
import confetti from 'canvas-confetti';

interface VictoryModalProps {
  levelName: string;
  isLastLevel: boolean;
  onNext: () => void;
  onMenu: () => void;
}

export function VictoryModal({ levelName, isLastLevel, onNext, onMenu }: VictoryModalProps) {
  useEffect(() => {
    const duration = 2000;
    const end = Date.now() + duration;

    const frame = () => {
      confetti({
        particleCount: 3,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: ['#00ff88', '#5555aa', '#ffaa00'],
      });
      confetti({
        particleCount: 3,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: ['#00ff88', '#5555aa', '#ffaa00'],
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    };

    frame();
  }, []);

  return (
    <div className="overlay victory">
      {isLastLevel ? (
        <>
          <img
            src="https://media.tenor.com/4RW4IZEHdDQAAAAM/n-simon.gif"
            alt="Simon"
            style={{
              width: 200,
              height: 200,
              objectFit: 'cover',
              borderRadius: 8,
              marginBottom: 16,
              border: '3px solid var(--retro-accent)',
              imageRendering: 'pixelated',
            }}
          />
          <p className="overlay-message" style={{ fontSize: 24, color: 'var(--retro-accent)', maxWidth: 360, textAlign: 'center' }}>
            Eres el segundo duro en sistema, el primero es Chacon
          </p>
          <div style={{ display: 'flex', gap: 12 }}>
            <button className="retro-button primary" onClick={onMenu}>
              Terminar
            </button>
            <button className="retro-button" onClick={onMenu}>
              Seleccionar Nivel
            </button>
          </div>
        </>
      ) : (
        <>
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
        </>
      )}
    </div>
  );
}
