import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { type ScreenId } from '../modes/registry';

export type Route =
  { name: 'home' } | { name: 'mode'; mode: ScreenId } | { name: 'stats' } | { name: 'support' };

interface NavValue {
  route: Route;
  navigate: (route: Route) => void;
  back: () => void;
  canBack: boolean;
}

const NavContext = createContext<NavValue | null>(null);

export function NavProvider({ children }: { children: ReactNode }) {
  const [stack, setStack] = useState<Route[]>([{ name: 'home' }]);

  const navigate = useCallback((route: Route) => {
    setStack((prev) => [...prev, route]);
    window.scrollTo(0, 0);
  }, []);

  const back = useCallback(() => {
    setStack((prev) => (prev.length > 1 ? prev.slice(0, -1) : prev));
    window.scrollTo(0, 0);
  }, []);

  const value = useMemo<NavValue>(() => {
    const route = stack[stack.length - 1] ?? { name: 'home' };
    return { route, navigate, back, canBack: stack.length > 1 };
  }, [stack, navigate, back]);

  return <NavContext.Provider value={value}>{children}</NavContext.Provider>;
}

export function useNav(): NavValue {
  const ctx = useContext(NavContext);
  if (!ctx) throw new Error('useNav は NavProvider の内側で使う');
  return ctx;
}
