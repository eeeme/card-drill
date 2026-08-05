import { NavProvider, useNav } from './app/navigation';
import { SettingsProvider } from './settings/SettingsContext';
import { Home } from './pages/Home';
import { Stats } from './pages/Stats';
import { Support } from './pages/Support';
import { MemoryMode } from './modes/MemoryMode';
import { RemainingMode } from './modes/RemainingMode';
import { ProbabilityMode } from './modes/ProbabilityMode';
import { QuizMode } from './modes/QuizMode';
import { ComingSoon } from './modes/ComingSoon';

function CurrentScreen() {
  const { route } = useNav();
  switch (route.name) {
    case 'home':
      return <Home />;
    case 'stats':
      return <Stats />;
    case 'support':
      return <Support />;
    case 'mode':
      switch (route.mode) {
        case 'memory':
          return <MemoryMode />;
        case 'remaining':
          return <RemainingMode />;
        case 'probability':
          return <ProbabilityMode />;
        case 'quiz':
          return <QuizMode />;
        default:
          return <ComingSoon mode={route.mode} />;
      }
    default:
      return <Home />;
  }
}

export function App() {
  return (
    <SettingsProvider>
      <NavProvider>
        <div className="app-shell">
          <CurrentScreen />
        </div>
      </NavProvider>
    </SettingsProvider>
  );
}
