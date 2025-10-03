import prisma from "../../prisma";
import { protectedProcedure, router } from "../lib/trpc";

export const dashboardRouter = router({
  get: router({
    dashboardData: protectedProcedure.query(async () => {
      return await prisma.$transaction(async (tx) => {
        const [totalElections, upcoming, active, completed] = await Promise.all(
          [
            tx.election.count(),
            tx.election.count({ where: { status: "UPCOMING" } }),
            tx.election.count({ where: { status: "ACTIVE" } }),
            tx.election.count({ where: { status: "COMPLETED" } }),
          ]
        );

        const totalCandidates = await tx.candidate.count();
        const totalVotes = await tx.vote.count();

        // Recent elections
        const recentElections = await tx.election.findMany({
          orderBy: { createdAt: "desc" },
          take: 5,
          include: {
            organization: { select: { id: true, name: true, shortName: true } },
            positions: {
              include: {
                candidates: {
                  include: { user: { select: { id: true, name: true } } },
                },
              },
            },
          },
        });

        return {
          elections: {
            total: totalElections,
            upcoming,
            active,
            completed,
          },
          candidates: {
            total: totalCandidates,
          },
          votes: {
            total: totalVotes,
          },
          recentElections,
        };
      });
    }),
  }),
});
