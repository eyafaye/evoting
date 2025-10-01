import z from "zod";

import { ElectionStatus } from "../../../../../../../../server/prisma/generated/enums";

export const positions = [
  { value: "president", label: "President" },
  { value: "vice-president", label: "Vice President" },
  { value: "secretary", label: "Secretary" },
  { value: "treasurer", label: "Treasurer" },
  { value: "auditor", label: "Auditor" },
  { value: "pro", label: "Public Relations Officer (PRO)" },
  { value: "senator", label: "Senator" },
  { value: "governor", label: "Governor" },
  { value: "vice-governor", label: "Vice Governor" },
  { value: "representative", label: "Representative" },
  { value: "board-member", label: "Board Member" },
];

export const getStatusColor = (status: string) => {
  switch (status) {
    case "active":
      return "bg-green-100 text-green-800 border-green-200";
    case "scheduled":
      return "bg-blue-100 text-blue-800 border-blue-200";
    case "completed":
      return "bg-gray-100 text-gray-800 border-gray-200";
    case "draft":
      return "bg-yellow-100 text-yellow-800 border-yellow-200";
    default:
      return "bg-gray-100 text-gray-800 border-gray-200";
  }
};

export const ElectionSchema = z.object({
  title: z.string().min(1, "Election title is required"),
  description: z.string().min(1, "Description is required"),
  startDate: z.string().min(1, "Start date is required"),
  endDate: z.string().min(1, "End date is required"),
  status: z.enum(ElectionStatus),
  positions: z.array(z.string()).min(1, "At least one position is required"),
  organizationId: z.string().min(1, "Organization is required"),
});

export function formatDateLocal(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
