import { TRPCError } from "@trpc/server";
import z from "zod";
import prisma from "../../prisma";
import { protectedProcedure, router } from "../lib/trpc";
import { ElectionStatus } from "../../prisma/generated/enums";

export const electionRouter = router({
  get: router({
    all: protectedProcedure.query(async () => {
      try {
        console.log('🔍 Fetching all elections...');
        
        const elections = await prisma.election.findMany({
          include: {
            electionCandidate: {
              include: {
                position: {
                  select: { id: true, name: true }
                },
                candidate: {
                  select: {
                    id: true,
                    name: true,
                    studentId: true,
                    yearAndCourse: true,
                    bio: true,
                    contact: true,
                    imageUrl: true,
                    organizationId: true,
                    createdAt: true,
                    updatedAt: true
                  }
                },
                votes: {
                  select: { id: true, userId: true }
                },
              },
            },
            organization: {
              select: {
                id: true,
                name: true,
                members: {
                  select: {
                    id: true,
                    user: {
                      select: {
                        id: true,
                        name: true,
                        email: true
                      }
                    }
                  }
                },
              },
            },
            vote: {
              select: {
                id: true,
                userId: true,
                createdAt: true
              }
            },
            positions: {
              select: { id: true, name: true }
            },
          },
          orderBy: {
            createdAt: "desc",
          },
        });

        console.log(`✅ Successfully fetched ${elections.length} elections`);
        return elections;
        
      } catch (error: any) {
        console.error('❌ Error in election.get.all:', {
          message: error.message,
          code: error.code,
          stack: error.stack
        });

        // Handle specific Prisma errors
        if (error.code === 'P2025') {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Required related records not found",
          });
        }

        if (error.code === 'P2016') {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Database query error - required relation missing",
          });
        }

        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to fetch elections. Please try again.",
        });
      }
    }),

    byOrganization: protectedProcedure
      .input(
        z.object({
          organizationId: z.string().min(1, "Organization ID is required"),
        })
      )
      .query(async ({ input }) => {
        const { organizationId } = input;

        try {
          console.log(`🔍 Fetching elections for organization: ${organizationId}`);
          
          const elections = await prisma.election.findMany({
            where: {
              organizationId: organizationId,
            },
            include: {
              positions: {
                select: { id: true, name: true }
              },
              electionCandidate: {
                include: {
                  position: {
                    select: { id: true, name: true }
                  },
                  candidate: {
                    select: {
                      id: true,
                      name: true,
                      studentId: true,
                      yearAndCourse: true,
                      bio: true,
                      contact: true,
                      imageUrl: true,
                      organizationId: true,
                      createdAt: true,
                      updatedAt: true
                    }
                  },
                  votes: {
                    select: { id: true, userId: true }
                  },
                },
              },
              organization: {
                select: {
                  id: true,
                  name: true,
                  members: {
                    select: {
                      id: true,
                      user: {
                        select: {
                          id: true,
                          name: true,
                          email: true
                        }
                      }
                    }
                  },
                },
              },
              vote: {
                select: {
                  id: true,
                  userId: true,
                  createdAt: true
                }
              },
            },
            orderBy: {
              createdAt: "desc",
            },
          });

          console.log(`✅ Found ${elections.length} elections for organization`);
          return elections;
          
        } catch (error: any) {
          console.error('❌ Error in election.byOrganization:', error);
          
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Failed to fetch organization elections",
          });
        }
      }),

    id: protectedProcedure
      .input(
        z.object({
          id: z.string().min(1, "Election ID is required"),
        })
      )
      .query(async ({ input }) => {
        try {
          console.log(`🔍 Fetching election by ID: ${input.id}`);
          
          const election = await prisma.election.findFirst({
            where: {
              id: input.id,
            },
            include: {
              vote: {
                include: {
                  user: {
                    select: {
                      id: true,
                      name: true,
                      email: true
                    }
                  },
                },
              },
              positions: {
                select: { id: true, name: true }
              },
              electionCandidate: {
                include: {
                  position: {
                    select: { id: true, name: true }
                  },
                  candidate: {
                    select: {
                      id: true,
                      name: true,
                      studentId: true,
                      yearAndCourse: true,
                      bio: true,
                      contact: true,
                      imageUrl: true,
                      createdAt: true,
                      updatedAt: true
                    }
                  },
                  votes: {
                    select: { id: true, userId: true }
                  },
                },
              },
              organization: {
                select: {
                  id: true,
                  name: true,
                  members: {
                    select: {
                      id: true,
                      user: {
                        select: {
                          id: true,
                          name: true,
                          email: true
                        }
                      }
                    }
                  },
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

          console.log(`✅ Found election: ${election.title}`);
          return election;
          
        } catch (error: any) {
          if (error instanceof TRPCError) throw error;
          
          console.error('❌ Error in election.id:', error);
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Failed to fetch election",
          });
        }
      }),

    byUserOrganization: protectedProcedure
      .input(
        z.object({
          userId: z.string().min(1, "User ID is required"),
          organizationId: z.string().min(1, "Organization ID is required"),
        })
      )
      .query(async ({ input }) => {
        const { userId, organizationId } = input;

        try {
          console.log(`🔍 Fetching elections for user ${userId} in org ${organizationId}`);
          
          const elections = await prisma.election.findMany({
            where: {
              organizationId: organizationId,
            },
            include: {
              electionCandidate: {
                include: {
                  position: {
                    select: { id: true, name: true }
                  },
                  candidate: {
                    select: {
                      id: true,
                      name: true,
                      studentId: true,
                      yearAndCourse: true,
                      bio: true,
                      contact: true,
                      imageUrl: true,
                      organizationId: true,
                      createdAt: true,
                      updatedAt: true
                    }
                  },
                  votes: {
                    select: { id: true, userId: true }
                  },
                },
              },
              positions: {
                select: { id: true, name: true }
              },
              vote: {
                where: { userId },
                include: {
                  electionCandidate: {
                    include: {
                      position: {
                        select: { id: true, name: true }
                      },
                    },
                  },
                },
              },
            },
            orderBy: {
              createdAt: "desc",
            },
          });

          const electionsWithVotedAll = elections.map((election) => {
            const positionCount = election.positions.length;
            const votedPositionIds = new Set(
              election.vote
                .map((vote) => vote.electionCandidate?.position?.id)
                .filter((id): id is string => !!id)
            );
            const votedCount = votedPositionIds.size;

            return {
              ...election,
              hasVotedAllPositions: votedCount === positionCount,
              hasVoted: votedCount > 0,
              votedCount,
              positionCount,
            };
          });

          console.log(`✅ Processed ${electionsWithVotedAll.length} elections with vote status`);
          return electionsWithVotedAll;
          
        } catch (error: any) {
          console.error('❌ Error in election.byUserOrganization:', error);
          
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Failed to fetch user organization elections",
          });
        }
      }),
  }),

  delete: router({
    id: protectedProcedure
      .input(
        z.object({
          id: z.string().min(1, "Election ID is required"),
        })
      )
      .mutation(async ({ input }) => {
        try {
          console.log(`🗑️ Deleting election: ${input.id}`);
          
          // Check if election exists first
          const existingElection = await prisma.election.findUnique({
            where: { id: input.id },
          });

          if (!existingElection) {
            throw new TRPCError({
              code: "NOT_FOUND",
              message: "Election not found",
            });
          }

          const deletedElection = await prisma.election.delete({
            where: {
              id: input.id,
            },
          });

          console.log(`✅ Successfully deleted election: ${deletedElection.title}`);
          return deletedElection;
          
        } catch (error: any) {
          console.error('❌ Error deleting election:', error);
          
          if (error.code === 'P2025') {
            throw new TRPCError({
              code: "NOT_FOUND",
              message: "Election not found",
            });
          }

          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Failed to delete election",
          });
        }
      }),
  }),

  create: protectedProcedure
    .input(
      z.object({
        title: z.string().min(1, "Election title is required"),
        description: z.string().min(1, "Description is required"),
        startDate: z.string().min(1, "Start date is required").transform((val) => new Date(val)),
        endDate: z.string().min(1, "End date is required").transform((val) => new Date(val)),
        positions: z.array(z.string().min(1, "Position name cannot be empty")),
        organizationId: z.string().min(1, "Organization is required"),
      })
    )
    .mutation(async ({ input }) => {
      try {
        console.log('📝 Creating new election...');
        
        // Validate dates
        if (input.startDate >= input.endDate) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "End date must be after start date",
          });
        }

        const election = await prisma.election.create({
          data: {
            title: input.title,
            description: input.description,
            startDate: input.startDate,
            endDate: input.endDate,
            positions: {
              create: input.positions.map((positionName) => ({
                name: positionName,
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
            organization: {
              select: { id: true, name: true }
            },
          },
        });

        console.log(`✅ Successfully created election: ${election.title}`);
        return election;
        
      } catch (error: any) {
        console.error('❌ Error creating election:', error);
        
        if (error instanceof TRPCError) throw error;

        if (error.code === 'P2003') {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Invalid organization ID",
          });
        }

        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to create election",
        });
      }
    }),

  update: protectedProcedure
    .input(
      z.object({
        id: z.string().min(1, "Election ID is required"),
        title: z.string().min(1, "Election title is required").optional(),
        description: z.string().min(1, "Description is required").optional(),
        startDate: z
          .string()
          .min(1, "Start date is required")
          .transform((val) => new Date(val))
          .optional(),
        endDate: z
          .string()
          .min(1, "End date is required")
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
        console.log(`✏️ Updating election: ${id}`);
        
        // Check if election exists
        const existingElection = await prisma.election.findUnique({
          where: { id },
        });

        if (!existingElection) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Election not found",
          });
        }

        // Validate dates if provided
        if (rest.startDate && rest.endDate && rest.startDate >= rest.endDate) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "End date must be after start date",
          });
        }

        let positionUpdates = {};
        
        if (positions) {
          const existingPositions = await prisma.position.findMany({
            where: { electionId: id },
          });

          const existingNames = existingPositions.map((p) => p.name);
          const incomingNames = positions;

          const toDelete = existingPositions
            .filter((p) => !incomingNames.includes(p.name))
            .map((p) => p.id);

          const toCreate = incomingNames.filter(
            (name) => !existingNames.includes(name)
          );

          positionUpdates = {
            positions: {
              deleteMany: {
                id: { in: toDelete },
              },
              create: toCreate.map((name) => ({ name })),
            },
          };
        }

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
            ...positionUpdates,
          },
          include: {
            positions: true,
            organization: {
              select: { id: true, name: true }
            },
          },
        });

        console.log(`✅ Successfully updated election: ${updatedElection.title}`);
        return updatedElection;
        
      } catch (error: any) {
        console.error('❌ Error updating election:', error);
        
        if (error instanceof TRPCError) throw error;

        if (error.code === 'P2025') {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Election not found",
          });
        }

        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to update election",
        });
      }
    }),

  position: router({
    addCandidate: protectedProcedure
      .input(
        z.object({
          candidateId: z.string().min(1, "Candidate ID is required"),
          positionId: z.string().min(1, "Position ID is required"),
          electionId: z.string().min(1, "Election ID is required"),
        })
      )
      .mutation(async ({ input }) => {
        const { candidateId, positionId, electionId } = input;

        try {
          console.log(`👥 Adding candidate ${candidateId} to position ${positionId} in election ${electionId}`);
          
          // Verify position exists and belongs to election
          const position = await prisma.position.findFirst({
            where: {
              id: positionId,
              electionId,
            },
            include: { 
              election: {
                select: { id: true, title: true, status: true }
              } 
            },
          });

          if (!position) {
            throw new TRPCError({
              code: "NOT_FOUND",
              message: "Position not found or does not belong to the specified election.",
            });
          }

          // Check if election is upcoming
          if (position.election.status !== "UPCOMING") {
            throw new TRPCError({
              code: "BAD_REQUEST",
              message: "Candidates can only be assigned to positions in upcoming elections.",
            });
          }

          // Verify candidate exists
          const candidate = await prisma.candidate.findUnique({
            where: { id: candidateId },
            select: { id: true, name: true }
          });

          if (!candidate) {
            throw new TRPCError({
              code: "NOT_FOUND",
              message: "Candidate not found.",
            });
          }

          // Check if candidate is already in this election
          const existing = await prisma.electionCandidate.findFirst({
            where: { 
              candidateId, 
              electionId 
            },
          });

          if (existing) {
            throw new TRPCError({
              code: "BAD_REQUEST",
              message: "Candidate is already added to this election.",
            });
          }

          // Add candidate to election position
          const electionCandidate = await prisma.electionCandidate.create({
            data: {
              electionId,
              candidateId,
              positionId,
            },
            include: {
              candidate: {
                select: {
                  id: true,
                  name: true,
                  studentId: true,
                  yearAndCourse: true,
                  bio: true,
                  contact: true,
                  imageUrl: true,
                  createdAt: true,
                  updatedAt: true
                }
              },
              election: {
                select: { id: true, title: true }
              },
              position: {
                select: { id: true, name: true }
              },
            },
          });

          console.log(`✅ Successfully added candidate ${candidate.name} to position`);
          return electionCandidate;
          
        } catch (error: any) {
          console.error('❌ Error adding candidate to position:', error);
          
          if (error instanceof TRPCError) throw error;

          if (error.code === 'P2003') {
            throw new TRPCError({
              code: "BAD_REQUEST",
              message: "Invalid candidate, position, or election ID",
            });
          }

          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Failed to add candidate to election position",
          });
        }
      }),
  }),
});