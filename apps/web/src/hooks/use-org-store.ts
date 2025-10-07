import { create } from "zustand";
import { persist } from "zustand/middleware";

interface OrgStore {
  orgId: string | null;
  setOrgId: (id: string) => void;
  clearOrg: () => void;
}

export const useOrgStore = create<OrgStore>()(
  persist(
    (set) => ({
      orgId: null,
      setOrgId: (id) => set({ orgId: id }),
      clearOrg: () => set({ orgId: null }),
    }),
    {
      name: "org-storage",
    }
  )
);
