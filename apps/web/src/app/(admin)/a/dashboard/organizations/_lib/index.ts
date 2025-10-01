import z from "zod";

export const OrganizationSchema = z.object({
  name: z.string().min(1, "Organization name is required"),
  description: z.string().min(1, "Description is required"),
  shortName: z.string().min(1, "Organization short name is required"),
});
