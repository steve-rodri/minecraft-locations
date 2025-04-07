import { z } from "zod"
import { protectedProcedure, trpcRouter } from "../trpc"
import {
  createPointSchema,
  editPointSchema,
} from "../interfaces/IPointRepository"

export const pointRouter = trpcRouter({
  getPoint: protectedProcedure
    .meta({ description: "Gets a single Point" })
    .input(z.object({ id: z.number() }))
    .query(({ ctx, input }) => {
      return ctx.pointRepo.getPoint(input.id, ctx.user.id)
    }),
  getPoints: protectedProcedure
    .meta({ description: "Gets a list of Points" })
    .input(z.object({ serverId: z.number() }))
    .query(({ ctx, input }) => {
      return ctx.pointRepo.getPoints(input.serverId, ctx.user.id)
    }),
  createPoint: protectedProcedure
    .meta({ description: "Creates a Point" })
    .input(createPointSchema)
    .mutation(({ ctx, input }) => {
      return ctx.pointRepo.createPoint(input, ctx.user.id)
    }),
  editPoint: protectedProcedure
    .meta({ description: "Edit a Point" })
    .input(editPointSchema)
    .mutation(({ ctx, input }) => {
      return ctx.pointRepo.editPoint(input, ctx.user.id)
    }),
  deletePoint: protectedProcedure
    .meta({ description: "Delete a Point" })
    .input(z.object({ id: z.number() }))
    .mutation(({ ctx, input }) => {
      return ctx.pointRepo.deletePoint(input.id, ctx.user.id)
    }),
})
