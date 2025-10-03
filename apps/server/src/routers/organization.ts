import { TRPCError } from "@trpc/server";
import z from "zod";
import prisma from "../../prisma";
import { protectedProcedure, router } from "../lib/trpc";
import { OrganizationRole } from "../../prisma/generated/enums";

export const organizationRouter = router({
  get: router({
    all: protectedProcedure.query(async () => {
      return await prisma.organization.findMany({
        include: {
          members: {
            include: {
              user: {
                select: {
                  id: true,
                  name: true,
                  email: true,
                  image: true,
                },
              },
            },
          },
          elections: {
            select: {
              id: true,
              title: true,
              status: true,
              startDate: true,
              endDate: true,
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
        return await prisma.organization.findFirst({
          where: {
            id: input.id,
          },
          include: {
            members: {
              include: {
                user: {
                  select: {
                    id: true,
                    name: true,
                    email: true,
                    image: true,
                  },
                },
              },
            },
            elections: {
              include: {
                positions: {
                  include: {
                    candidates: true,
                  },
                },
              },
            },
            candidates: {
              include: {
                user: {
                  select: {
                    id: true,
                    name: true,
                    email: true,
                  },
                },
                position: true,
              },
            },
          },
        });
      }),
    byUser: protectedProcedure
      .input(
        z.object({
          userId: z.string().optional(),
        })
      )
      .query(async ({ input, ctx }) => {
        const { userId } = input;
        const currentUserId = userId || ctx.session.user.id;

        return await prisma.organization.findMany({
          where: {
            members: {
              some: {
                userId: currentUserId,
              },
            },
          },
          include: {
            members: {
              where: {
                userId: currentUserId,
              },
              include: {
                user: {
                  select: {
                    id: true,
                    name: true,
                    email: true,
                    image: true,
                  },
                },
              },
            },
            elections: {
              select: {
                id: true,
                title: true,
                status: true,
                startDate: true,
                endDate: true,
              },
            },
          },
          orderBy: {
            createdAt: "desc",
          },
        });
      }),
  }),
  create: protectedProcedure
    .input(
      z.object({
        name: z.string().min(1, "Organization name is required"),
        description: z.string().optional(),
        shortName: z.string().min(1, "Organization short name is required"),
      })
    )
    .mutation(async ({ input, ctx }) => {
      try {
        const organization = await prisma.organization.create({
          data: {
            name: input.name,
            description: input.description,
            shortName: input.shortName,
          },
        });

        // await prisma.organizationMember.create({
        //   data: {
        //     organizationId: organization.id,
        //     userId: ctx.session.user.id,
        //     role: OrganizationRole.ADMIN,
        //   },
        // });

        return organization;
      } catch (err) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to create organization",
          cause: err,
        });
      }
    }),
  update: protectedProcedure
    .input(
      z.object({
        id: z.string().min(1),
        name: z.string().min(1, "Organization name is required").optional(),
        description: z.string().optional(),
        shortName: z.string().min(1, "Organization short name is required"),
      })
    )
    .mutation(async ({ input, ctx }) => {
      try {
        const membership = await prisma.organizationMember.findFirst({
          where: {
            organizationId: input.id,
            userId: ctx.session.user.id,
            role: OrganizationRole.ADMIN,
          },
        });

        if (!membership) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "Only organization admins can update organization details",
          });
        }

        return await prisma.organization.update({
          where: { id: input.id },
          data: {
            ...(input.name && { name: input.name }),
            ...(input.description !== undefined && {
              description: input.description,
            }),
            ...(input.shortName !== undefined && {
              shortName: input.shortName,
            }),
          },
        });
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
  delete: protectedProcedure
    .input(
      z.object({
        id: z.string().min(1),
      })
    )
    .mutation(async ({ input, ctx }) => {
      try {
        // Check if user is admin of the organization
        const membership = await prisma.organizationMember.findFirst({
          where: {
            organizationId: input.id,
            userId: ctx.session.user.id,
            role: OrganizationRole.ADMIN,
          },
        });

        if (!membership) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "Only organization admins can delete the organization",
          });
        }

        return await prisma.organization.delete({
          where: {
            id: input.id,
          },
        });
      } catch (err) {
        if (err instanceof TRPCError) {
          throw err;
        }
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to delete organization",
          cause: err,
        });
      }
    }),
  members: router({
    add: protectedProcedure
      .input(
        z.object({
          organizationId: z.string().min(1),
          userId: z.string().min(1),
          role: z.enum(OrganizationRole).default(OrganizationRole.MEMBER),
        })
      )
      .mutation(async ({ input, ctx }) => {
        try {
          // Check if the requester is admin of the organization
          const requesterMembership = await prisma.organizationMember.findFirst(
            {
              where: {
                organizationId: input.organizationId,
                userId: ctx.session.user.id,
                role: OrganizationRole.ADMIN,
              },
            }
          );

          if (!requesterMembership) {
            throw new TRPCError({
              code: "FORBIDDEN",
              message: "Only organization admins can add members",
            });
          }

          // Check if user is already a member
          const existingMembership = await prisma.organizationMember.findFirst({
            where: {
              organizationId: input.organizationId,
              userId: input.userId,
            },
          });

          if (existingMembership) {
            throw new TRPCError({
              code: "CONFLICT",
              message: "User is already a member of this organization",
            });
          }

          return await prisma.organizationMember.create({
            data: {
              organizationId: input.organizationId,
              userId: input.userId,
              role: input.role,
            },
            include: {
              user: {
                select: {
                  id: true,
                  name: true,
                  email: true,
                  image: true,
                },
              },
            },
          });
        } catch (err) {
          if (err instanceof TRPCError) {
            throw err;
          }
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Failed to add member",
            cause: err,
          });
        }
      }),
    remove: protectedProcedure
      .input(
        z.object({
          organizationId: z.string().min(1),
          userId: z.string().min(1),
        })
      )
      .mutation(async ({ input, ctx }) => {
        try {
          // Check if the requester is admin of the organization
          const requesterMembership = await prisma.organizationMember.findFirst(
            {
              where: {
                organizationId: input.organizationId,
                userId: ctx.session.user.id,
                role: OrganizationRole.ADMIN,
              },
            }
          );

          if (!requesterMembership) {
            throw new TRPCError({
              code: "FORBIDDEN",
              message: "Only organization admins can remove members",
            });
          }

          return await prisma.organizationMember.delete({
            where: {
              organizationId_userId: {
                organizationId: input.organizationId,
                userId: input.userId,
              },
            },
          });
        } catch (err) {
          if (err instanceof TRPCError) {
            throw err;
          }
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Failed to remove member",
            cause: err,
          });
        }
      }),
    updateRole: protectedProcedure
      .input(
        z.object({
          organizationId: z.string().min(1),
          userId: z.string().min(1),
          role: z.enum(OrganizationRole),
        })
      )
      .mutation(async ({ input, ctx }) => {
        try {
          // Check if the requester is admin of the organization
          const requesterMembership = await prisma.organizationMember.findFirst(
            {
              where: {
                organizationId: input.organizationId,
                userId: ctx.session.user.id,
                role: OrganizationRole.ADMIN,
              },
            }
          );

          if (!requesterMembership) {
            throw new TRPCError({
              code: "FORBIDDEN",
              message: "Only organization admins can update member roles",
            });
          }

          // Use a transaction to update both organization member role and user role
          return await prisma.$transaction(async (tx) => {
            // Update the organization member role
            const updatedMember = await tx.organizationMember.update({
              where: {
                organizationId_userId: {
                  organizationId: input.organizationId,
                  userId: input.userId,
                },
              },
              data: {
                role: input.role,
              },
              include: {
                user: {
                  select: {
                    id: true,
                    name: true,
                    email: true,
                    image: true,
                    role: true,
                  },
                },
              },
            });

            // Update the user's role based on the organization role
            if (input.role === OrganizationRole.ADMIN) {
              await tx.user.update({
                where: {
                  id: input.userId,
                },
                data: {
                  role: "org",
                },
              });
            } else if (input.role === OrganizationRole.MEMBER) {
              await tx.user.update({
                where: {
                  id: input.userId,
                },
                data: {
                  role: "user",
                },
              });
            }

            return updatedMember;
          });
        } catch (err) {
          if (err instanceof TRPCError) {
            throw err;
          }
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Failed to update member role",
            cause: err,
          });
        }
      }),
  }),
});
