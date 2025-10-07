import { TRPCError } from "@trpc/server";
import z from "zod";
import prisma from "../../prisma";
import { protectedProcedure, router } from "../lib/trpc";
import { ElectionStatus } from "../../prisma/generated/enums";

export const electionRouter = router({
  get: router({
    all: protectedProcedure.query(async () => {
      return await prisma.election.findMany({
        include: {
          positions: {
            include: {
              candidates: {
                include: {
                  vote: true,
                },
              },
            },
          },
          organization: true,
        },
        orderBy: {
          createdAt: "desc",
        },
      });
    }),
    byOrganization: protectedProcedure
      .input(
        z.object({
          organizationId: z.string().nullable(),
        })
      )
      .query(async ({ input }) => {
        const { organizationId } = input;

        if (!organizationId) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Organization ID is required.",
          });
        }

        return await prisma.election.findMany({
          where: {
            organizationId: organizationId,
          },
          include: {
            positions: {
              include: {
                candidates: {
                  include: {
                    vote: true,
                  },
                },
              },
            },
          },
          orderBy: {
            createdAt: "desc",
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
        return await prisma.election.findFirst({
          where: {
            id: input.id,
          },
          include: {
            vote: {
              include: {
                user: true,
              },
            },
            positions: {
              include: {
                candidates: {
                  orderBy: {
                    createdAt: "asc",
                  },
                  include: {
                    position: true,
                  },
                },
              },
            },
          },
        });
      }),
    byUserOrganization: protectedProcedure
      .input(
        z.object({
          userId: z.string().optional(),
          organizationId: z.string().nullable(),
        })
      )
      .query(async ({ input, ctx }) => {
        const { userId, organizationId } = input;

        if (!userId) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "User ID is required.",
          });
        }

        if (!organizationId) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Organization ID is required.",
          });
        }

        const elections = await prisma.election.findMany({
          where: {
            organizationId: organizationId,
          },
          include: {
            positions: {
              include: {
                candidates: true,
              },
            },
            vote: {
              where: {
                userId: userId,
              },
            },
          },
          orderBy: {
            createdAt: "desc",
          },
        });

        // Now compute for each election whether user voted for all positions
        const electionsWithVotedAll = elections.map((e) => {
          const positionCount = e.positions.length;
          // Get unique positionIds from votes in this election for this user
          const votedPositionIds = new Set(e.vote.map((v) => v.positionId));
          const votedCount = votedPositionIds.size;

          return {
            ...e,
            hasVotedAllPositions: votedCount === positionCount,
            hasVoted: votedCount > 0,
          };
        });

        return electionsWithVotedAll;
      }),
    hasUserVoted: protectedProcedure
      .input(
        z.object({
          electionId: z.string().min(1),
          userId: z.string().optional(),
        })
      )
      .query(async ({ input, ctx }) => {
        const { electionId, userId } = input;
        const currentUserId = userId || ctx.session.user.id;

        // Check if user has any votes in this election
        const userVotes = await prisma.vote.findMany({
          where: {
            electionId,
            userId: currentUserId,
          },
          include: {
            candidate: true,
          },
        });

        // Get election details to check total positions
        const election = await prisma.election.findUnique({
          where: { id: electionId },
          include: {
            positions: true,
          },
        });

        if (!election) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Election not found",
          });
        }

        const hasVoted = userVotes.length > 0;
        const hasVotedAllPositions =
          userVotes.length === election.positions.length;

        return {
          hasVoted,
          hasVotedAllPositions,
          votes: userVotes,
          totalPositions: election.positions.length,
          votedPositions: userVotes.length,
        };
      }),
  }),
  delete: router({
    id: protectedProcedure
      .input(
        z.object({
          id: z.string().min(1),
        })
      )
      .mutation(async ({ input }) => {
        try {
          return await prisma.election.delete({
            where: {
              id: input.id,
            },
          });
        } catch (err) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Failed to update election",
            cause: err,
          });
        }
      }),
  }),
  create: protectedProcedure
    .input(
      z.object({
        title: z.string().min(1, "Election title is required"),
        description: z.string().min(1, "Description is required"),
        startDate: z.string().transform((val) => new Date(val)),
        endDate: z.string().transform((val) => new Date(val)),
        positions: z.array(z.string().min(1, "Position name cannot be empty")),
        organizationId: z.string().min(1, "Organization is required"),
      })
    )
    .mutation(async ({ input }) => {
      try {
        return await prisma.election.create({
          data: {
            title: input.title,
            description: input.description,
            startDate: input.startDate,
            endDate: input.endDate,
            positions: {
              create: input.positions.map((pos) => ({
                name: pos,
              })),
            },
            organization: {
              connect: {
                id: input.organizationId,
              },
            },
          },
          include: {
            positions: true,
          },
        });
      } catch (err) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to create election",
          cause: err,
        });
      }
    }),
  update: protectedProcedure
    .input(
      z.object({
        id: z.string().min(1),
        title: z.string().min(1, "Election title is required").optional(),
        description: z.string().min(1, "Description is required").optional(),
        startDate: z
          .string()
          .transform((val) => new Date(val))
          .optional(),
        endDate: z
          .string()
          .transform((val) => new Date(val))
          .optional(),
        status: z.enum(ElectionStatus).optional(),
        positions: z
          .array(z.string().min(1, "Position name cannot be empty"))
          .optional(),
        organizationId: z
          .string()
          .min(1, "Organization is required")
          .optional(),
      })
    )
    .mutation(async ({ input }) => {
      const { id, positions, ...rest } = input;
      try {
        const existing = await prisma.position.findMany({
          where: { electionId: id },
        });

        const existingNames = existing.map((p) => p.name);
        const incomingNames = positions ?? [];

        const toDelete = existing
          .filter((p) => !incomingNames.includes(p.name))
          .map((p) => p.id);

        const toCreate = incomingNames.filter(
          (name) => !existingNames.includes(name)
        );

        const updatedElection = await prisma.election.update({
          where: { id },
          data: {
            ...(rest.title && { title: rest.title }),
            ...(rest.description && { description: rest.description }),
            ...(rest.startDate && { startDate: rest.startDate }),
            ...(rest.endDate && { endDate: rest.endDate }),
            ...(rest.status && { status: rest.status }),
            ...(rest.organizationId && {
              organization: { connect: { id: rest.organizationId } },
            }),
            ...(positions && {
              positions: {
                deleteMany: {
                  id: { in: toDelete },
                },
                create: toCreate.map((name) => ({ name })),
              },
            }),
          },
          include: {
            positions: true,
          },
        });

        return updatedElection;
      } catch (err) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to update election",
          cause: err,
        });
      }
    }),
  position: router({
    addCandidate: protectedProcedure
      .input(
        z.object({
          candidateId: z.string().min(1, "Candidate ID is required").optional(),
          positionId: z.string().min(1, "Position ID is required"),
          electionId: z.string().min(1, "Election ID is required"),
        })
      )
      .mutation(async ({ input }) => {
        const { candidateId, positionId, electionId } = input;
        try {
          if (!candidateId) {
            throw new TRPCError({
              code: "BAD_REQUEST",
              message: "Candidate ID is required.",
            });
          }

          const position = await prisma.position.findFirst({
            where: {
              id: positionId,
              electionId,
            },
            include: { election: true },
          });

          if (!position) {
            throw new TRPCError({
              code: "NOT_FOUND",
              message:
                "Position not found or does not belong to the specified election.",
            });
          }

          if (position.election.status !== "UPCOMING") {
            throw new TRPCError({
              code: "BAD_REQUEST",
              message:
                "Candidates can only be assigned to positions linked to upcoming elections.",
            });
          }

          const candidate = await prisma.candidate.findUnique({
            where: { id: candidateId },
          });

          if (!candidate) {
            throw new TRPCError({
              code: "NOT_FOUND",
              message: "Candidate not found.",
            });
          }

          if (candidate.positionId === positionId) {
            throw new TRPCError({
              code: "BAD_REQUEST",
              message: "Candidate is already assigned to this position.",
            });
          }

          const updatedCandidate = await prisma.candidate.update({
            where: { id: candidateId },
            data: {
              positionId,
            },
            include: {
              position: {
                include: { election: true },
              },
            },
          });

          return updatedCandidate;
        } catch (err) {
          if (err instanceof TRPCError) {
            throw err;
          }
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Failed to update add candidate",
            cause: err,
          });
        }
      }),
  }),
});
