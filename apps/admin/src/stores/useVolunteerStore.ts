import { create } from 'zustand';

export interface Task {
  id: string;
  incidentId: string;
  title: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  status: 'assigned' | 'accepted' | 'in_progress' | 'waiting' | 'completed' | 'cancelled';
  instructions: string;
  location: {
    latitude: number;
    longitude: number;
  };
}

interface VolunteerStore {
  role: 'medical' | 'security' | 'volunteer' | 'ops';
  status: 'offline' | 'idle' | 'busy';
  activeTask: Task | null;
  currentLocation: { latitude: number; longitude: number } | null;
  setRole: (role: VolunteerStore['role']) => void;
  setStatus: (status: VolunteerStore['status']) => void;
  setActiveTask: (task: Task | null) => void;
  updateLocation: (latitude: number, longitude: number) => void;
}

export const useVolunteerStore = create<VolunteerStore>((set) => ({
  role: 'volunteer',
  status: 'offline',
  activeTask: null,
  currentLocation: null,
  setRole: (role) => set({ role }),
  setStatus: (status) => set({ status }),
  setActiveTask: (activeTask) => set({ activeTask, status: activeTask ? 'busy' : 'idle' }),
  updateLocation: (latitude, longitude) => set({ currentLocation: { latitude, longitude } }),
}));
