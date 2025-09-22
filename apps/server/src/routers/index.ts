import { protectedProcedure, publicProcedure, router } from "../lib/trpc";
import { candidateRouter } from "./candidate";
import { electionRouter } from "./election";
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
  user: userRouter,
  candidate: candidateRouter,
  vote: voteRouter
});
export type AppRouter = typeof appRouter;
