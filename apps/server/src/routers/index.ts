import { protectedProcedure, publicProcedure, router } from "../lib/trpc";
import { electionRouter } from "./election";
import { todoRouter } from "./todo";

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
});
export type AppRouter = typeof appRouter;
