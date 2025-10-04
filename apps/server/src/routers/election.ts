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
                  user: true,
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
                    user: true,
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
                    user: true,
                  },
                },
              },
            },
          },
        });
      }),
    slug: router({
      user: protectedProcedure
        .input(
          z.object({
            userId: z.string().optional(),
          })
        )
        .query(async ({ input, ctx }) => {
          const { userId } = input;
          const currentUserId = userId || ctx.session.user.id;

          const elections = await prisma.election.findMany({
            include: {
              positions: {
                include: {
                  candidates: {
                    include: {
                      user: true,
                    },
                  },
                },
              },
              vote: {
                where: {
                  userId: currentUserId,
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
            position: true,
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
      try {
        return await prisma.election.update({
          where: { id: input.id },
          data: {
            ...(input.title && { title: input.title }),
            ...(input.description && { description: input.description }),
            ...(input.startDate && { startDate: input.startDate }),
            ...(input.endDate && { endDate: input.endDate }),
            ...(input.status && { status: input.status }),
            ...(input.positions && {
              positions: {
                deleteMany: {},
                create: input.positions.map((pos) => ({
                  name: pos,
                })),
              },
            }),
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
          message: "Failed to update election",
          cause: err,
        });
      }
    }),
});
