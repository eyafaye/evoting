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

      const election = await prisma.election.findUnique({
        where: { id: electionId },
        include: {
          positions: true,
          electionCandidate: {
            include: { position: true },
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

      const existingVotes = await prisma.vote.findMany({
        where: { electionId, userId },
      });

      if (existingVotes.length > 0)
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "You have already voted in this election",
        });

      // Validate votes
      for (const vote of votes) {
        const candidate = election.electionCandidate.find(
          (ec) =>
            ec.position &&
            ec.position.id === vote.positionId &&
            ec.candidateId === vote.candidateId
        );

        if (!candidate)
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: `Candidate ${vote.candidateId} not found for position ${vote.positionId}`,
          });
      }

      const result = await prisma.$transaction(
        votes.map((vote) => {
          const ec = election.electionCandidate.find(
            (ec) =>
              ec.position &&
              ec.position.id === vote.positionId &&
              ec.candidateId === vote.candidateId
          );

          if (!ec) {
            throw new TRPCError({
              code: "BAD_REQUEST",
              message: `Candidate ${vote.candidateId} not found for position ${vote.positionId}`,
            });
          }

          return prisma.vote.create({
            data: {
              userId,
              electionId,
              electionCandidateId: ec.id,
            },
          });
        })
      );

      return {
        success: true,
        votes: result,
        message: "Vote submitted successfully",
      };
    }),
  getByUser: protectedProcedure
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
          electionCandidate: {
            include: {
              candidate: true,
              position: true,
            },
          },
        },
        orderBy: {
          createdAt: "asc",
        },
      });

      return votes;
    }),
});
