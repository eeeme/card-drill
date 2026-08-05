import { type ReactNode } from 'react';
import { useNav } from '../app/navigation';
import './Screen.css';

interface ScreenProps {
  title: string;
  subtitle?: string;
  /** ホーム直下でない画面は戻るボタンを出す。 */
  showBack?: boolean;
  children: ReactNode;
}

export function Screen({ title, subtitle, showBack = true, children }: ScreenProps) {
  const { back, canBack } = useNav();
  return (
    <div className="screen">
      <header className="screen-head">
        {showBack && canBack ? (
          <button type="button" className="screen-back" onClick={back} aria-label="戻る">
            ←
          </button>
        ) : (
          <span className="screen-back-spacer" />
        )}
        <div>
          <h1 className="screen-title">{title}</h1>
          {subtitle && <p className="screen-sub">{subtitle}</p>}
        </div>
      </header>
      {children}
    </div>
  );
}
