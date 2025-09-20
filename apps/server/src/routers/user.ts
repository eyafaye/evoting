import { TRPCError } from "@trpc/server";
import z from "zod/v4";
import prisma from "../../prisma";
import { protectedProcedure, router } from "../lib/trpc";

export const userRouter = router({
  get: router({
    all: protectedProcedure.query(async () => {
      return await prisma.user.findMany({
        orderBy: {
          createdAt: "desc",
        },
      });
    }),
  }),
  update: protectedProcedure
    .input(
      z.object({
        id: z.string().min(1),
        name: z.string().min(1),
        email: z.email().min(1),
      })
    )
    .mutation(async ({ input }) => {
      const { id, name, email } = input;
      try {
        const user = await prisma.user.update({
          where: {
            id: id,
          },
          data: {
            name,
            email,
          },
        });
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
