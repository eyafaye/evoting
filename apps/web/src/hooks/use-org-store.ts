import { create } from "zustand";
import { persist } from "zustand/middleware";

interface OrgStore {
  orgId: string | null;
  isAdmin: boolean;
  setOrgId: (id: string) => void;
  setIsAdmin: (value: boolean) => void;
  clearOrg: () => void;
}

export const useOrgStore = create<OrgStore>()(
  persist(
    (set) => ({
      orgId: null,
      isAdmin: false,
      setOrgId: (id) => set({ orgId: id }),
      setIsAdmin: (value) => set({ isAdmin: value }),
      clearOrg: () => set({ orgId: null, isAdmin: false }),
    }),
    {
      name: "org-storage",
    }
  )
);
