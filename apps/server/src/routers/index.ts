import { protectedProcedure, publicProcedure, router } from "../lib/trpc";
import { candidateRouter } from "./candidate";
import { electionRouter } from "./election";
import { todoRouter } from "./todo";
import { userRouter } from "./user";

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
  candidate: candidateRouter
});
export type AppRouter = typeof appRouter;
