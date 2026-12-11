import type { ThemeMode, WorkspaceTab } from '../data/types';
import type { AppViewMode } from '../state/useLessonStore';

interface HeaderProps {
  theme: ThemeMode;
  viewMode: AppViewMode;
  activeTab: WorkspaceTab;
  onOpenHome: () => void;
  onSelectTab: (tab: WorkspaceTab) => void;
  onToggleTheme: () => void;
  onOpenSearch: () => void;
  onOpenDashboard: () => void;
  onOpenDrawer: () => void;
}

const WORKSPACE_TABS: { id: WorkspaceTab; label: string }[] = [
  { id: 'learn', label: 'Learn' },
  { id: 'practice', label: 'Practice' },
  { id: 'challenge', label: 'Challenge' },
];

export function Header({
  theme,
  viewMode,
  activeTab,
  onOpenHome,
  onSelectTab,
  onToggleTheme,
  onOpenSearch,
  onOpenDashboard,
  onOpenDrawer,
}: HeaderProps) {
  return (
    <header className="top">
      <div className="brand">
        <button
          type="button"
          className="brand-home-btn"
          onClick={onOpenHome}
          title="𝓛ogic𝓛ader Home"
          aria-label="Go to LogicLadder home page"
        >
          <span className="brand-logo-wrap">
            <img
              src="/logicladder-logo.jpg"
              alt="𝓛ogic𝓛ader"
              className="brand-logo-img"
            />
          </span>
        </button>
      </div>

      <nav className="tabs desktop-only" aria-label="Lesson tabs">
        <button
          type="button"
          className={`tab-btn ${viewMode === 'landing' ? 'is-active' : ''}`}
          aria-current={viewMode === 'landing' ? 'page' : undefined}
          onClick={onOpenHome}
        >
          Home
        </button>
        {WORKSPACE_TABS.map((tab) => {
          const isActive = viewMode === 'workspace' && activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              className={`tab-btn ${isActive ? 'is-active' : ''}`}
              aria-current={isActive ? 'page' : undefined}
              onClick={() => onSelectTab(tab.id)}
            >
              {tab.label}
            </button>
          );
        })}
        <button
          type="button"
          className={`tab-btn ${viewMode === 'dashboard' ? 'is-active' : ''}`}
          aria-current={viewMode === 'dashboard' ? 'page' : undefined}
          onClick={onOpenDashboard}
        >
          Dashboard
        </button>
      </nav>

      <div className="header-actions">
        <button
          type="button"
          className="search-trigger desktop-only"
          onClick={onOpenSearch}
          aria-label="Search lessons and CSS properties"
        >
          <span className="search-trigger-left">
            <svg width="14" height="14" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <circle cx="9" cy="9" r="6" stroke="currentColor" strokeWidth="1.8" />
              <path d="M13.5 13.5L17 17" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
            <span className="search-trigger-label">Search lessons, CSS…</span>
          </span>
          <kbd className="kbd-cap">Ctrl K</kbd>
        </button>

        <button
          type="button"
          className="icon-btn mobile-only"
          onClick={onOpenSearch}
          aria-label="Search lessons"
        >
          <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <circle cx="9" cy="9" r="6" stroke="currentColor" strokeWidth="1.8" />
            <path d="M13.5 13.5L17 17" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </button>

        <button
          type="button"
          className="icon-btn"
          onClick={onToggleTheme}
          aria-label={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
          title={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
        >
          {theme === 'light' ? (
            <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path
                d="M15.8 12.6A6.5 6.5 0 0 1 7.4 4.2a6.5 6.5 0 1 0 8.4 8.4Z"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinejoin="round"
              />
            </svg>
          ) : (
            <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <circle cx="10" cy="10" r="3.5" stroke="currentColor" strokeWidth="1.7" />
              <path
                d="M10 2.5V4M10 16v1.5M2.5 10H4M16 10h1.5M4.7 4.7l1.1 1.1M14.2 14.2l1.1 1.1M15.3 4.7l-1.1 1.1M5.8 14.2l-1.1 1.1"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
              />
            </svg>
          )}
        </button>

        <button
          type="button"
          className="icon-btn mobile-only"
          onClick={onOpenDrawer}
          aria-label="Open course curriculum"
        >
          <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path
              d="M3.5 5.5h13M3.5 10h13M3.5 14.5h13"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
        </button>
      </div>
    </header>
  );
}
