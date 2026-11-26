import { useState } from 'react';
import { BinaryDecimalStationWorkspace } from './components/BinaryDecimalStationWorkspace';
import { PeripheralsStationWorkspace } from './components/PeripheralsStationWorkspace';
import { ProfessorTutorStationWorkspace } from './components/ProfessorTutorStationWorkspace';
import { StationMenu } from './components/StationMenu';
import { StationWorkspace } from './components/StationWorkspace';
import { TeacherModeView } from './components/TeacherModeView';
import { TopBar } from './components/TopBar';
import { STATIONS } from './data/stations';
import { CustomChallenge, DifficultyLevel } from './types/lab';
import { loadCustomChallenges, saveCustomChallenges } from './utils/customChallenges';

export default function App() {
  const [activeStationId, setActiveStationId] = useState<string | null>(null);
  const [selectedLevel, setSelectedLevel] = useState<DifficultyLevel>('base');
  const [isTeacherMode, setIsTeacherMode] = useState(false);
  const [customChallenges, setCustomChallenges] = useState<CustomChallenge[]>(() =>
    loadCustomChallenges(),
  );

  const activeStation = activeStationId
    ? STATIONS.find((s) => s.id === activeStationId && s.available) ?? null
    : null;

  const handleOpenStation = (stationId: string) => {
    setIsTeacherMode(false);
    const target = STATIONS.find((s) => s.id === stationId && s.available);
    if (target) {
      setActiveStationId(target.id);
    }
  };

  const handleOpenPrimaryStation = () => {
    const firstAvailable = STATIONS.find((s) => s.available);
    if (firstAvailable) {
      handleOpenStation(firstAvailable.id);
    }
  };

  const handleSaveCustomChallenges = (next: CustomChallenge[]) => {
    setCustomChallenges(next);
    saveCustomChallenges(next);
  };

  return (
    <div className="min-h-screen bg-[#070C17] text-slate-100 flex flex-col">
      <TopBar
        activeStationTitle={isTeacherMode ? 'Modo Professor' : activeStation ? activeStation.title : null}
        onGoHome={() => {
          setIsTeacherMode(false);
          setActiveStationId(null);
        }}
        onOpenActiveStation={handleOpenPrimaryStation}
        onOpenStation={handleOpenStation}
      />

      <div className="flex-1">
        {isTeacherMode ? (
          <TeacherModeView
            customChallenges={customChallenges}
            onSaveChallenges={handleSaveCustomChallenges}
            onExitTeacherMode={() => setIsTeacherMode(false)}
          />
        ) : activeStation?.id === 'conhece-os-perifericos' ? (
          <PeripheralsStationWorkspace onExitToMenu={() => setActiveStationId(null)} />
        ) : activeStation?.id === 'professor-tutor' ? (
          <ProfessorTutorStationWorkspace onExitToMenu={() => setActiveStationId(null)} />
        ) : activeStation?.id === 'conversao-binario-decimal' ? (
          <BinaryDecimalStationWorkspace onExitToMenu={() => setActiveStationId(null)} />
        ) : activeStation ? (
          <StationWorkspace
            selectedLevel={selectedLevel}
            onSelectLevel={setSelectedLevel}
            onExitToMenu={() => setActiveStationId(null)}
            onOpenTeacherMode={() => setIsTeacherMode(true)}
            customChallenges={customChallenges}
          />
        ) : (
          <StationMenu
            selectedLevel={selectedLevel}
            onSelectLevel={setSelectedLevel}
            onEnterStation={(stationId) => setActiveStationId(stationId)}
            onOpenTeacherMode={() => setIsTeacherMode(true)}
          />
        )}
      </div>

      <footer className="border-t border-slate-800/70 bg-[#070C17] py-4 px-4 sm:px-6 text-center text-xs text-slate-500">
        Laboratório de Informática · TIC 5.º e 6.º anos · Funciona integralmente no navegador sem recolha de dados pessoais
      </footer>
    </div>
  );
}
