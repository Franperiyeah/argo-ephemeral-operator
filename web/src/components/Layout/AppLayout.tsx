import { useState, ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import catIcon from '../../catcss-icon.svg';
import { demo } from '../../api/demo';
export function AppLayout({ children }: { children: ReactNode }) {
  const [dark, setDark] = useState(document.documentElement.dataset.catTheme === 'dark');
  return (
    <>
      <header>
        <div className="shell cat-toolbar">
          <strong className="word">
            <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true">
              <path
                fill="currentColor"
                d="M1 9 16 1l15 8-15 8zM1 16l4-2 11 6 11-6 4 2-15 8zM1 23l4-2 11 6 11-6 4 2-15 8z"
              />
            </svg>
            Argo <span>Ephemeral</span>
          </strong>
          <nav className="cat-toolbar">
            <NavLink to="/environments">Environments</NavLink>
            <NavLink to="/settings">Settings</NavLink>
          </nav>
          {demo && <small className="demo">Local demo</small>}
          <button
            className="icon"
            aria-label="Dark mode"
            aria-pressed={dark}
            onClick={() => {
              const theme = dark ? 'light' : 'dark';
              document.documentElement.dataset.catTheme = theme;
              localStorage.setItem('argo-theme', theme);
              setDark(!dark);
            }}
          >
            {dark ? '☼' : '☾'}
          </button>
        </div>
      </header>
      <main className="shell">{children}</main>
      <footer className="shell app-credit">
        <a href="https://catcss.org/" target="_blank" rel="noopener noreferrer">
          <img src={catIcon} width="20" height="18" alt="" />
          <span>
            Built with <strong>CatCSS</strong>
          </span>
        </a>
      </footer>
    </>
  );
}
