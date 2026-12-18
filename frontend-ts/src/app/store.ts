import type { AuthUser } from '../types/user';

export interface AppState {
  user: AuthUser | null;
  authLoaded: boolean;
}

type Listener = (state: AppState) => void;

const state: AppState = {
  user: null,
  authLoaded: false
};

const listeners = new Set<Listener>();

export const store = {
  getState(): AppState {
    return state;
  },

  setUser(user: AuthUser | null): void {
    state.user = user;
    state.authLoaded = true;
    listeners.forEach((fn) => fn(state));
  },

  subscribe(listener: Listener): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }
};
