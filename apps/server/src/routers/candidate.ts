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

  update: protectedProcedure
    .input(
      z.object({
        id: z.string().min(1, "Candidate ID is required"),
        name: z.string().min(1, "Candidate name is required"),
        party: z.string().nullable().optional(),
        bio: z.string().min(1, "Bio is required"),
      })
    )
    .mutation(async ({ input }) => {
      const { id, name, bio, party } = input;

      const candidate = await prisma.candidate.findUnique({
        where: { id },
        include: {
          position: {
            include: {
              election: true,
            },
          },
        },
      });

      if (!candidate) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Candidate not found",
        });
      }

      if (candidate.position.election.status !== "UPCOMING") {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message:
            "Cannot update candidate once the election is active or completed",
        });
      }

      const updated = await prisma.candidate.update({
        where: { id },
        data: {
          name,
          bio,
          party,
        },
      });

      return updated;
    }),

  delete: protectedProcedure
    .input(z.object({ id: z.string().min(1, "Candidate ID is required") }))
    .mutation(async ({ input }) => {
      const { id } = input;

      const candidate = await prisma.candidate.findUnique({
        where: { id },
        include: {
          position: {
            include: { election: true },
          },
        },
      });

      if (!candidate) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Candidate not found",
        });
      }

      if (candidate.position.election.status !== "UPCOMING") {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message:
            "Cannot delete candidate once the election is active or completed",
        });
      }

      await prisma.candidate.delete({
        where: { id },
      });

      return { success: true };
    }),
});
