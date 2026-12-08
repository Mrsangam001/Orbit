import { create } from 'zustand';
import { initialTrack } from '../data/tracks';

type Selection = { selected: number; select: (index: number) => void };
export const useSelection = create<Selection>(set => ({
  selected: initialTrack,
  select: index => set({ selected:index }),
}));
