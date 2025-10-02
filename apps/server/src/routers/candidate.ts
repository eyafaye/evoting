import { TRPCError } from "@trpc/server";
import z from "zod";
import prisma from "../../prisma";
import { protectedProcedure, router } from "../lib/trpc";

export const candidateRouter = router({
  get: router({
    availableUsers: protectedProcedure
      .input(
        z.object({
          positionId: z.string().min(1, "Position ID is required"),
        })
      )
      .query(async ({ input }) => {
        const { positionId } = input;

        // Get all users who are not already candidates for this position
        const users = await prisma.user.findMany({
          where: {
            NOT: {
              candidates: {
                some: {
                  positionId,
                },
              },
            },
          },
          select: {
            id: true,
            name: true,
            email: true,
            schoolId: true,
            year: true,
            section: true,
          },
          orderBy: {
            name: "asc",
          },
        });

        return users;
      }),
  }),

  create: protectedProcedure
    .input(
      z.object({
        name: z.string().min(1, "Candidate name is required"),
        bio: z.string().min(1, "Bio is required"),
        positionId: z.string().min(1, "Position ID is required"),
        userId: z.string().min(1, "User ID is required"),
      })
    )
    .mutation(async ({ input }) => {
      const { name, bio, positionId, userId } = input;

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

      // Check if user exists
      const user = await prisma.user.findUnique({
        where: { id: userId },
      });

      if (!user) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "User not found",
        });
      }

      // Check if user is already a candidate for this position
      const existingCandidate = await prisma.candidate.findFirst({
        where: {
          positionId,
          userId,
        },
      });

      if (existingCandidate) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "User is already a candidate for this position",
        });
      }

      const candidate = await prisma.candidate.create({
        data: {
          name,
          bio,
          positionId,
          userId,
        },
        include: {
          user: true,
          position: true,
        },
      });

      return candidate;
    }),

  update: protectedProcedure
    .input(
      z.object({
        id: z.string().min(1, "Candidate ID is required"),
        name: z.string().min(1, "Candidate name is required"),
        bio: z.string().min(1, "Bio is required"),
      })
    )
    .mutation(async ({ input }) => {
      const { id, name, bio } = input;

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
