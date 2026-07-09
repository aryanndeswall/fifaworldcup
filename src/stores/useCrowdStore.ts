import { create } from 'zustand';

export interface ZoneDensity {
  zoneId: string;
  densityPercentage: number;
  occupancyCount: number;
  riskScore: number;
}

interface CrowdStore {
  zoneDensities: Record<string, ZoneDensity>;
  gateEntryRates: Record<string, number>;
  updateZoneDensity: (zoneId: string, density: ZoneDensity) => void;
  updateGateRate: (gateId: string, rate: number) => void;
}

export const useCrowdStore = create<CrowdStore>((set) => ({
  zoneDensities: {},
  gateEntryRates: {},
  updateZoneDensity: (zoneId, density) => set((state) => ({
    zoneDensities: {
      ...state.zoneDensities,
      [zoneId]: density,
    }
  })),
  updateGateRate: (gateId, rate) => set((state) => ({
    gateEntryRates: {
      ...state.gateEntryRates,
      [gateId]: rate,
    }
  })),
}));
