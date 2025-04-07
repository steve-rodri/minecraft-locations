import { initTRPC, TRPCError } from "@trpc/server"
import { TRPCPanelMeta } from "trpc-panel"

import { Context } from "./context"

const t = initTRPC.context<Context>().meta<TRPCPanelMeta>().create()

export const trpcRouter = t.router
export const trpcMiddleware = t.middleware
export const publicProcedure = t.procedure

const isAuthenticated = trpcMiddleware(async ({ ctx, next }) => {
  if (!ctx.user?.id) {
    throw new TRPCError({ code: "UNAUTHORIZED" })
  }
  return next({ ctx: { ...ctx, user: { id: ctx.user.id } } })
})

export const protectedProcedure = publicProcedure.use(isAuthenticated)
