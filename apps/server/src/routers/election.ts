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
              candidates: true,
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
    slug: router({
      user: protectedProcedure
        .input(
          z.object({
            userId: z.string().optional(),
          })
        )
        .query(async ({ input }) => {
          const { userId } = input;
          const elections = await prisma.election.findMany({
            include: {
              vote: {
                where: {
                  id: userId,
                },
              },
              positions: {
                include: {
                  candidates: true,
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
            };
          });

          return electionsWithVotedAll;
        }),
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
        status: z.enum(ElectionStatus),
        positions: z.array(z.string().min(1, "Position name cannot be empty")),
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
            status: input.status,
            positions: {
              create: input.positions.map((pos) => ({
                name: pos,
              })),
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
