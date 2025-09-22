import { TRPCError } from "@trpc/server";
import z from "zod";
import prisma from "../../prisma";
import { protectedProcedure, router } from "../lib/trpc";

export const voteRouter = router({
  submit: protectedProcedure
    .input(
      z.object({
        electionId: z.string().min(1, "Election ID is required"),
        votes: z.array(
          z.object({
            positionId: z.string().min(1, "Position ID is required"),
            candidateId: z.string().min(1, "Candidate ID is required"),
          })
        ),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const { electionId, votes } = input;
      const userId = ctx.session.user.id;

      // Check if election exists and is active
      const election = await prisma.election.findUnique({
        where: { id: electionId },
        include: {
          positions: {
            include: {
              candidates: true,
            },
          },
        },
      });

      if (!election) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Election not found",
        });
      }

      if (election.status !== "ACTIVE") {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Election is not currently active",
        });
      }

      // Check if election has ended
      if (new Date() > election.endDate) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Election has ended",
        });
      }

      // Validate that all positions have votes
      const positionIds = election.positions.map((p) => p.id);
      const votedPositionIds = votes.map((v) => v.positionId);
      
      if (positionIds.length !== votedPositionIds.length) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "You must vote for all positions",
        });
      }

      // Check for duplicate position votes
      const uniquePositionIds = new Set(votedPositionIds);
      if (uniquePositionIds.size !== votedPositionIds.length) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "You can only vote once per position",
        });
      }

      // Validate that all positions are from this election
      const invalidPositions = votedPositionIds.filter(
        (id) => !positionIds.includes(id)
      );
      if (invalidPositions.length > 0) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Invalid position IDs",
        });
      }

      // Validate candidates exist and belong to the correct positions
      for (const vote of votes) {
        const position = election.positions.find((p) => p.id === vote.positionId);
        if (!position) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: `Position ${vote.positionId} not found`,
          });
        }

        const candidate = position.candidates.find((c) => c.id === vote.candidateId);
        if (!candidate) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: `Candidate ${vote.candidateId} not found for position ${position.name}`,
          });
        }
      }

      // Check if user has already voted in this election
      const existingVotes = await prisma.vote.findMany({
        where: {
          electionId,
          userId,
        },
      });

      if (existingVotes.length > 0) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "You have already voted in this election",
        });
      }

      // For now, we'll use a transaction to create all votes
      const result = await prisma.$transaction(async (tx) => {
        // Create all votes
        const createdVotes = await Promise.all(
          votes.map((vote) =>
            tx.vote.create({
              data: {
                electionId,
                positionId: vote.positionId,
                candidateId: vote.candidateId,
                userId,
              },
            })
          )
        );

        // Update election total votes count
        await tx.election.update({
          where: { id: electionId },
          data: {
            totalVotes: {
              increment: 1, // One vote per election (one vote per position)
            },
          },
        });

        return createdVotes;
      });

      return {
        success: true,
        votes: result,
        message: "Vote submitted successfully",
      };
    }),

  getUserVotes: protectedProcedure
    .input(
      z.object({
        electionId: z.string().min(1, "Election ID is required"),
      })
    )
    .query(async ({ input, ctx }) => {
      const { electionId } = input;
      const userId = ctx.session.user.id;

      const votes = await prisma.vote.findMany({
        where: {
          electionId,
          userId,
        },
        include: {
          candidate: true,
          position: true,
        },
      });

      return votes;
    }),
});
