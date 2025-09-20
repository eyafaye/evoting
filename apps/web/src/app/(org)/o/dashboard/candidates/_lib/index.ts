import z from "zod";

export const CandidateSchema = z.object({
  name: z.string().min(1, "Full name is required"),
  bio: z.string().min(1, "Bio is required"),
  positionId: z.string().min(1, "Position is required"),
});
