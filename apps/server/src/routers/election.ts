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
                candidates: {
                  include: {
                    user: true,
                    position: true,
                  },
                },
              },
            },
          },
        });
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
});
