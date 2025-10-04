export const OrganizationRole = {
  ADMIN: "ADMIN",
  MEMBER: "MEMBER",
} as const;

export type OrganizationRole =
  (typeof OrganizationRole)[keyof typeof OrganizationRole];

export const UserRole = {
  USER: "user",
  ADMIN: "admin",
  ORG: "org",
} as const;

export type UserRole = (typeof UserRole)[keyof typeof UserRole];

export const ElectionStatus = {
  ACTIVE: "ACTIVE",
  COMPLETED: "COMPLETED",
  UPCOMING: "UPCOMING",
} as const;

export type ElectionStatus =
  (typeof ElectionStatus)[keyof typeof ElectionStatus];
