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

        // 🧮 Fetch recent elections with computed vote counts
        const recentElections = await tx.election.findMany({
          orderBy: { createdAt: "desc" },
          take: 5,
          include: {
            _count: {
              select: { vote: true },
            },
            organization: { select: { id: true, name: true, shortName: true } },
          },
        });

        // Add computed totalVotes for each election
        const recentElectionsWithVotes = recentElections.map((e) => ({
          id: e.id,
          title: e.title,
          status: e.status,
          organization: e.organization,
          totalVotes: e._count.vote, // ✅ uses relation count
        }));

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
          recentElections: recentElectionsWithVotes,
        };
      });
    }),
  }),
});
