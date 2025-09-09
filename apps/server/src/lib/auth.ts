import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import prisma from "../../prisma";
import { admin, customSession } from "better-auth/plugins";

async function getUserInfo(userId: string): Promise<{ role: string | null }> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { role: true },
  });

  if (!user) {
    throw new Error("User not found");
  }

  return {
    role: user.role || "",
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
  plugins: [
    admin(),
    customSession(async ({ user, session }) => {
      const userInfo = await getUserInfo(session.userId);
      return {
        user: {
          ...user,
          role: userInfo.role,
        },
        session,
      };
    }),
  ],
});
