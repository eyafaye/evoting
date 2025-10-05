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
        organizationId: z.string().min(1, "Organization ID is required"),
      })
    )
    .mutation(async ({ input }) => {
      const { name, bio, yearAndCourse, studentId, contact, organizationId } =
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
          organizationId,
        },
        include: {
          position: true,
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
      })
    )
    .mutation(async ({ input }) => {
      const { id, ...rest } = input;
      try {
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

        if (candidate.position?.election.status !== "UPCOMING") {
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
          positionId: z.string(),
          candidateId: z.string(),
        })
      )
      .mutation(async ({ input }) => {
        const { positionId, candidateId } = input;

        const candidate = await prisma.candidate.findUnique({
          where: { id: candidateId },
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

        if (candidate.position?.election.status !== "UPCOMING") {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message:
              "Cannot delete candidate once the election is active or completed",
          });
        }

        const updatedPosition = await prisma.position.update({
          where: { id: positionId },
          data: {
            candidates: {
              disconnect: { id: candidateId },
            },
          },
          include: {
            candidates: true,
          },
        });

        return updatedPosition;
      }),
  }),
});
