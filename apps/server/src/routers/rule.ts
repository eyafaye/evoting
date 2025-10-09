import { TRPCError } from "@trpc/server";
import z from "zod";
import prisma from "../../prisma";
import { protectedProcedure, router } from "../lib/trpc";

export const ruleRouter = router({
  get: protectedProcedure.query(async () => {
    return await prisma.rule.findMany();
  }),
  update: protectedProcedure
    .input(
      z.object({
        id: z.string().min(1),
        description: z.string().min(1, "Rule is required"),
      })
    )
    .mutation(async ({ input }) => {
      try {
        return await prisma.rule.update({
          where: {
            id: input.id,
          },
          data: {
            description: input.description,
          },
        });
      } catch (err) {
        if (err instanceof TRPCError) {
          throw err;
        }
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to update organization",
          cause: err,
        });
      }
    }),
});
