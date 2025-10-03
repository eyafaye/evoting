import { protectedProcedure, publicProcedure, router } from "../lib/trpc";
import { candidateRouter } from "./candidate";
import { dashboardRouter } from "./dashboard";
import { electionRouter } from "./election";
import { organizationRouter } from "./organization";
import { todoRouter } from "./todo";
import { userRouter } from "./user";
import { voteRouter } from "./vote";

export const appRouter = router({
  healthCheck: publicProcedure.query(() => {
    return "OK";
  }),
  privateData: protectedProcedure.query(({ ctx }) => {
    return {
      message: "This is private",
      user: ctx.session.user,
    };
  }),
  todo: todoRouter,
  election: electionRouter,
  organization: organizationRouter,
  user: userRouter,
  candidate: candidateRouter,
  vote: voteRouter,
  dashboard: dashboardRouter,
});
export type AppRouter = typeof appRouter;
