import { useState, useCallback, useMemo } from 'react';
import { generateLevels } from './data/levelGenerator';
import { useGameState } from './hooks/useGameState';
import { LevelMenu } from './components/LevelMenu';
import { GameBoard } from './components/GameBoard';
import { VictoryModal } from './components/VictoryModal';

function App() {
  const [view, setView] = useState<'menu' | 'game'>('menu');
  const levels = useMemo(() => generateLevels(), []);
  const {
    state,
    startPath,
    moveToNode,
    endPath,
    resetLevel,
    selectLevel,
    triggerFailure,
    resetProgress,
  } = useGameState();

  const currentLevel = levels[state.currentLevel];

  const handleSelectLevel = useCallback(
    (levelId: number) => {
      selectLevel(levelId);
      setView('game');
    },
    [selectLevel]
  );

  const handleBackToMenu = useCallback(() => {
    setView('menu');
    resetLevel();
  }, [resetLevel]);

  const handleNextLevel = useCallback(() => {
    const nextId = state.currentLevel + 1;
    if (nextId < levels.length) {
      selectLevel(nextId);
    } else {
      setView('menu');
      resetLevel();
    }
  }, [state.currentLevel, levels.length, selectLevel, resetLevel]);

  return (
    <>
      {view === 'menu' && (
        <LevelMenu
          levels={levels}
          completedLevels={state.completedLevels}
          currentLevel={state.currentLevel}
          allCompleted={state.completedLevels.size === levels.length}
          onSelectLevel={handleSelectLevel}
          onResetProgress={resetProgress}
        />
      )}

      {view === 'game' && currentLevel && (
        <>
          <GameBoard
            level={currentLevel}
            state={state}
            onStartPath={startPath}
            onMoveToNode={moveToNode}
            onEndPath={endPath}
            onResetLevel={resetLevel}
            onTriggerFailure={triggerFailure}
            onBackToMenu={handleBackToMenu}
          />
          {state.isVictory && (
              <VictoryModal
                levelName={currentLevel.name}
                isLastLevel={state.currentLevel === levels.length - 1}
                onNext={handleNextLevel}
                onMenu={handleBackToMenu}
              />
          )}
        </>
      )}
    </>
  );
}

export default App;
