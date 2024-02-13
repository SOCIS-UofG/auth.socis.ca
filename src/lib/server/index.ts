import { authRouter } from "./routers/auth";
import { emailRouter } from "./routers/email";
import { passwordRouter } from "./routers/password";
import { userRouter } from "./routers/user";
import { router } from "./trpc";

export const appRouter = router({
  ...emailRouter,
  ...passwordRouter,
  ...authRouter,
  ...userRouter,
});

export type AppRouter = typeof appRouter;
