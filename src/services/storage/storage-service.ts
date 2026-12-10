import { TestSession } from '../../types/test';
import { OverallStatistics } from '../../types/storage';
import { createEmptyStatistics } from '../../features/statistics/stats-service';

export interface IStorageService {
  getActiveSession(): TestSession | null;
  saveActiveSession(session: TestSession, immediate?: boolean): void;
  flushPendingSession?(): void;
  clearActiveSession(): void;
  getStatistics(): OverallStatistics;
  saveStatistics(stats: OverallStatistics): void;
  clearStatistics(): void;
  getTheme(): 'light' | 'dark';
  saveTheme(theme: 'light' | 'dark'): void;
}

const STORAGE_KEYS = {
  ACTIVE_SESSION: 'medlatin_active_session',
  STATISTICS: 'medlatin_statistics',
  THEME: 'medlatin_theme',
  SESSION_TIMEOUT_SECONDS: 60
};

export class LocalStorageService implements IStorageService {
  private saveTimeout: ReturnType<typeof setTimeout> | null = null;
  private pendingSession: TestSession | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      window.addEventListener('beforeunload', () => {
        this.flushPendingSession();
      });
    }
  }

  public flushPendingSession(): void {
    if (this.saveTimeout) {
      clearTimeout(this.saveTimeout);
      this.saveTimeout = null;
    }
    if (this.pendingSession) {
      try {
        const updated = {
          ...this.pendingSession,
          lastActiveTime: Date.now()
        };
        localStorage.setItem(STORAGE_KEYS.ACTIVE_SESSION, JSON.stringify(updated));
      } catch (err) {
        console.error('Failed to save session to localStorage:', err);
      }
      this.pendingSession = null;
    }
  }

  /**
   * Retrieves active session if inactive time <= 60 seconds.
   */
  public getActiveSession(): TestSession | null {
    if (this.pendingSession) {
      const now = Date.now();
      const diffSeconds = (now - this.pendingSession.lastActiveTime) / 1000;
      if (diffSeconds > STORAGE_KEYS.SESSION_TIMEOUT_SECONDS) {
        this.clearActiveSession();
        return null;
      }
      return this.pendingSession;
    }

    try {
      const raw = localStorage.getItem(STORAGE_KEYS.ACTIVE_SESSION);
      if (!raw) return null;

      const session: TestSession = JSON.parse(raw);
      const now = Date.now();
      const diffSeconds = (now - session.lastActiveTime) / 1000;

      if (diffSeconds > STORAGE_KEYS.SESSION_TIMEOUT_SECONDS) {
        // Expired per 60 seconds requirement
        this.clearActiveSession();
        return null;
      }

      return session;
    } catch (err) {
      console.error('Failed to load active session from localStorage:', err);
      return null;
    }
  }

  public saveActiveSession(session: TestSession, immediate: boolean = false): void {
    this.pendingSession = session;
    if (immediate) {
      this.flushPendingSession();
      return;
    }
    if (this.saveTimeout) {
      clearTimeout(this.saveTimeout);
    }
    this.saveTimeout = setTimeout(() => {
      this.flushPendingSession();
    }, 200);
  }

  public clearActiveSession(): void {
    if (this.saveTimeout) {
      clearTimeout(this.saveTimeout);
      this.saveTimeout = null;
    }
    this.pendingSession = null;
    try {
      localStorage.removeItem(STORAGE_KEYS.ACTIVE_SESSION);
    } catch (err) {
      console.error('Failed to clear active session:', err);
    }
  }

  public getStatistics(): OverallStatistics {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.STATISTICS);
      if (!raw) return createEmptyStatistics();
      return JSON.parse(raw);
    } catch (err) {
      console.error('Failed to load statistics:', err);
      return createEmptyStatistics();
    }
  }

  public saveStatistics(stats: OverallStatistics): void {
    try {
      localStorage.setItem(STORAGE_KEYS.STATISTICS, JSON.stringify(stats));
    } catch (err) {
      console.error('Failed to save statistics:', err);
    }
  }

  public clearStatistics(): void {
    try {
      localStorage.setItem(STORAGE_KEYS.STATISTICS, JSON.stringify(createEmptyStatistics()));
    } catch (err) {
      console.error('Failed to clear statistics:', err);
    }
  }

  public getTheme(): 'light' | 'dark' {
    try {
      const theme = localStorage.getItem(STORAGE_KEYS.THEME);
      return theme === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  }

  public saveTheme(theme: 'light' | 'dark'): void {
    try {
      localStorage.setItem(STORAGE_KEYS.THEME, theme);
    } catch (err) {
      console.error('Failed to save theme preference:', err);
    }
  }
}

export const storageService = new LocalStorageService();
