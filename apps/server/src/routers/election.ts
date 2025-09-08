import { TRPCError } from "@trpc/server";
import z from "zod";
import prisma from "../../prisma";
import { protectedProcedure, router } from "../lib/trpc";

export const electionRouter = router({
  get: router({
    all: protectedProcedure.query(async () => {
      return await prisma.election.findMany({
        orderBy: {
          id: "asc",
        },
      });
    }),
    id: protectedProcedure
      .input(
        z.object({
          id: z.string().min(1),
        })
      )
      .query(async ({ input }) => {
        return await prisma.election.findUnique({
          where: {
            id: input.id,
          },
          include: {
            positions: {
              include: {
                candidates: true,
              },
            },
          },
        });
      }),
  }),
});
