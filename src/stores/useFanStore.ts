import { create } from 'zustand';

export interface Ticket {
  ticketCode: string;
  sectionName: string;
  rowIdentifier: string;
  seatNumber: string;
  gateRecommendation: string;
}

interface FanStore {
  ticket: Ticket | null;
  currentLocation: { latitude: number; longitude: number } | null;
  accessibilityRequired: boolean;
  setTicket: (ticket: Ticket | null) => void;
  updateLocation: (latitude: number, longitude: number) => void;
  toggleAccessibility: (required: boolean) => void;
}

export const useFanStore = create<FanStore>((set) => ({
  ticket: null,
  currentLocation: null,
  accessibilityRequired: false,
  setTicket: (ticket) => set({ ticket }),
  updateLocation: (latitude, longitude) => set({ currentLocation: { latitude, longitude } }),
  toggleAccessibility: (accessibilityRequired) => set({ accessibilityRequired }),
}));
