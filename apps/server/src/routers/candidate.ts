import { TRPCError } from "@trpc/server";
import z from "zod";
import prisma from "../../prisma";
import { protectedProcedure, router } from "../lib/trpc";

export const candidateRouter = router({
  create: protectedProcedure
    .input(
      z.object({
        name: z.string().min(1, "Candidate name is required"),
        party: z.string().optional().nullable(),
        bio: z.string().min(1, "Bio is required"),
        positionId: z.string().min(1, "Position ID is required"),
      })
    )
    .mutation(async ({ input }) => {
      const { name, bio, party, positionId } = input;

      const position = await prisma.position.findUnique({
        where: { id: positionId },
        include: { election: true },
      });

      if (!position) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Position not found",
        });
      }

      if (position.election.status !== "UPCOMING") {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message:
            "Candidates can only be added before the election starts (UPCOMING).",
        });
      }

      const candidate = await prisma.candidate.create({
        data: {
          name,
          bio,
          party,
          positionId,
        },
      });

      return candidate;
    }),
});
