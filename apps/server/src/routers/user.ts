import { TRPCError } from "@trpc/server";
import z from "zod/v4";
import prisma from "../../prisma";
import { protectedProcedure, router } from "../lib/trpc";

export const userRouter = router({
  get: router({
    all: protectedProcedure.query(async () => {
      return await prisma.user.findMany({
        where: {
          role: {
            not: "admin",
          },
        },
        orderBy: {
          createdAt: "desc",
        },
      });
    }),
  }),
  update: protectedProcedure
    .input(
      z.object({
        id: z.string().min(1, { message: "User ID is required" }),
        name: z.string().min(1, { message: "Name is required" }),
        email: z
          .email({ message: "Invalid email address" })
          .min(1, { message: "Email is required" }),
        schoolId: z.string().min(1, { message: "School ID is required" }),
        section: z.string().min(1, { message: "Section is required" }),
        year: z.number().min(1, { message: "Year is required" }),
        role: z.enum(["admin", "org", "user"]),
      })
    )
    .mutation(async ({ input }) => {
      const { id, role, ...rest } = input;
      try {
        const user = await prisma.user.update({
          where: {
            id: id,
          },
          data: {
            role,
            ...rest,
          },
        });

        if (role === "user") {
          await prisma.organizationMember.updateMany({
            where: { userId: id },
            data: { role: "MEMBER" },
          });
        }

        return user;
      } catch (error: any) {
        if (error.code === "P2002" && error.meta?.target?.includes("email")) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Email already exists",
          });
        }
        if (error.code === "P2025") {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "User not found",
          });
        }
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to update user",
        });
      }
    }),
});
