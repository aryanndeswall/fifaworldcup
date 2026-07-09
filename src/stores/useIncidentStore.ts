import { create } from 'zustand';

export interface Incident {
  id: string;
  zoneId: string;
  title: string;
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  status: 'reported' | 'dispatching' | 'active' | 'resolved';
  location: {
    latitude: number;
    longitude: number;
  };
  reportedAt: string;
}

interface IncidentStore {
  incidents: Incident[];
  activeSeverityFilter: string | null;
  setIncidents: (incidents: Incident[]) => void;
  addIncident: (incident: Incident) => void;
  updateIncidentStatus: (id: string, status: Incident['status']) => void;
  setSeverityFilter: (severity: string | null) => void;
}

export const useIncidentStore = create<IncidentStore>((set) => ({
  incidents: [],
  activeSeverityFilter: null,
  setIncidents: (incidents) => set({ incidents }),
  addIncident: (incident) => set((state) => ({ 
    incidents: [incident, ...state.incidents] 
  })),
  updateIncidentStatus: (id, status) => set((state) => ({
    incidents: state.incidents.map((inc) => 
      inc.id === id ? { ...inc, status } : inc
    )
  })),
  setSeverityFilter: (severity) => set({ activeSeverityFilter: severity }),
}));
