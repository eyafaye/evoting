import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import prisma from "../../prisma";
import { admin as adminPlugin, customSession } from "better-auth/plugins";
import { type OrganizationMember } from "../../prisma/generated/client";

async function getUserInfo(userId: string): Promise<{
  role: string | null;
  schoolId: string | null;
  section: string | null;
  year: number | null;
  organizationMemberships: OrganizationMember[];
}> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      role: true,
      schoolId: true,
      section: true,
      year: true,
      organizationMemberships: true,
    },
  });

  if (!user) {
    throw new Error("User not found");
  }

  return {
    role: user.role || "",
    // party: user.party || null,
    schoolId: user.schoolId || null,
    section: user.section || null,
    year: user.year || null,
    organizationMemberships: user.organizationMemberships,
  };
}

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  trustedOrigins: [process.env.CORS_ORIGIN || ""],
  emailAndPassword: {
    enabled: true,
  },
  advanced: {
    defaultCookieAttributes: {
      sameSite: "none",
      secure: true,
      httpOnly: true,
    },
  },
  user: {
    additionalFields: {
      schoolId: {
        type: "string",
      },
      section: {
        type: "string",
      },
      year: {
        type: "number",
      },
    },
  },
  plugins: [
    adminPlugin(),
    customSession(async ({ user, session }) => {
      const userInfo = await getUserInfo(session.userId);
      return {
        user: {
          ...user,
          role: userInfo.role,
          // party: userInfo.party,
          schoolId: userInfo.schoolId,
          section: userInfo.section,
          year: userInfo.year,
          organizationMemberships: userInfo.organizationMemberships,
        },
        session,
      };
    }),
  ],
});
