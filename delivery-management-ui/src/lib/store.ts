import { create } from 'zustand';
import { UserContext } from '@/models/user-models';

interface AppState {
  currentRoute: string;
  userContext: UserContext | null; 
  setCurrentRoute: (route: string) => void;
  setUserContext: (context: UserContext | null) => void;
}

export const useAppStore = create<AppState>((set) => ({
  currentRoute: 'dashboard',
  userContext: null,
  setCurrentRoute: (route) => set({ currentRoute: route }),
  setUserContext: (context) => set({ userContext: context }),
}));
