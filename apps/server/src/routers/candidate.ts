import { TRPCError } from "@trpc/server";
import z from "zod";
import prisma from "../../prisma";
import { protectedProcedure, router } from "../lib/trpc";

export const candidateRouter = router({
  get: router({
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

        return await prisma.candidate.findMany({
          where: {
            organizationId: organizationId,
          },
          orderBy: {
            createdAt: "desc",
          },
        });
      }),
    position: protectedProcedure.query(async () => {
      return await prisma.position.findMany();
    }),
  }),

  create: protectedProcedure
    .input(
      z.object({
        name: z.string().min(1, "Candidate name is required"),
        bio: z.string().min(1, "Bio is required"),
        yearAndCourse: z.string().min(1, "Year and course is required"),
        studentId: z.string().min(1, "Student ID is required"),
        contact: z.string().min(1, "Contact is required"),
        imageUrl: z.string().optional(),
        organizationId: z.string().min(1, "Organization ID is required"),
      })
    )
    .mutation(async ({ input }) => {
      const { name, bio, yearAndCourse, studentId, contact, imageUrl, organizationId } =
        input;

      // const position = await prisma.position.findUnique({
      //   where: { id: positionId },
      //   include: { election: true },
      // });

      // if (!position) {
      //   throw new TRPCError({
      //     code: "NOT_FOUND",
      //     message: "Position not found",
      //   });
      // }

      // if (position.election && position.election.status !== "UPCOMING") {
      //   throw new TRPCError({
      //     code: "BAD_REQUEST",
      //     message:
      //       "Candidates can only be added to positions linked to upcoming elections.",
      //   });
      // }

      // const existingCandidate = await prisma.candidate.findFirst({
      //   where: {
      //     studentId,
      //     positionId,
      //   },
      // });

      // if (existingCandidate) {
      //   throw new TRPCError({
      //     code: "BAD_REQUEST",
      //     message: "This student is already a candidate for this position.",
      //   });
      // }

      const candidate = await prisma.candidate.create({
        data: {
          name,
          bio,
          yearAndCourse,
          studentId,
          contact,
          imageUrl,
          organizationId,
        },
      });
      return candidate;
    }),

  update: protectedProcedure
    .input(
      z.object({
        id: z.string().min(1, "Candidate ID is required"),
        name: z.string().min(1, "Candidate name is required").optional(),
        bio: z.string().min(1, "Bio is required").optional(),
        yearAndCourse: z
          .string()
          .min(1, "Year and course is required")
          .optional(),
        studentId: z.string().min(1, "Student ID is required").optional(),
        contact: z.string().min(1, "Contact is required").optional(),
        imageUrl: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const { id, ...rest } = input;
      try {
        const candidate = await prisma.candidate.findUnique({
          where: { id },
        });

        if (!candidate) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Candidate not found",
          });
        }

        const updated = await prisma.candidate.update({
          where: { id },
          data: { ...rest },
        });

        return updated;
      } catch (err) {
        if (err instanceof TRPCError) {
          throw err;
        }
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to update organization",
          cause: err,
        });
      }
    }),

  delete: router({
    id: protectedProcedure
      .input(z.object({ id: z.string().min(1, "Candidate ID is required") }))
      .mutation(async ({ input }) => {
        const { id } = input;

        const candidate = await prisma.candidate.findUnique({
          where: { id },
          include: {
            electionCandidate: {
              include: {
                position: {
                  include: {
                    election: true,
                  },
                },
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

        const hasActiveElection = candidate.electionCandidate.some(
          (ec) => ec.position?.election?.status !== "UPCOMING"
        );

        if (hasActiveElection) {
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
    removeCandidate: protectedProcedure
      .input(
        z.object({
          electionId: z.string(),
          positionId: z.string(),
          candidateId: z.string(),
        })
      )
      .mutation(async ({ input }) => {
        const { electionId, positionId, candidateId } = input;

        try {
          const election = await prisma.election.findUnique({
            where: { id: electionId },
            select: { status: true },
          });

          if (!election) {
            throw new TRPCError({
              code: "NOT_FOUND",
              message: "Election not found.",
            });
          }

          if (election.status !== "UPCOMING") {
            throw new TRPCError({
              code: "BAD_REQUEST",
              message:
                "Cannot remove candidates once the election is active or completed.",
            });
          }

          const electionCandidate = await prisma.electionCandidate.findFirst({
            where: {
              electionId,
              candidateId,
              ...(positionId && { positionId }),
            },
          });

          if (!electionCandidate) {
            throw new TRPCError({
              code: "NOT_FOUND",
              message: "Candidate is not assigned to this election.",
            });
          }

          await prisma.electionCandidate.delete({
            where: { id: electionCandidate.id },
          });

          return {
            message: "Candidate removed successfully.",
            candidateId,
            electionId,
          };
        } catch (err) {
          if (err instanceof TRPCError) throw err;

          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Failed to add candidate to election.",
            cause: err,
          });
        }
      }),
  }),
});
