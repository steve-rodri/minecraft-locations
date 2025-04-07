import { relations } from "drizzle-orm"
import { integer, pgTable, varchar, primaryKey } from "drizzle-orm/pg-core"
import { timestamps } from "./columns.helpers"

export const usersTable = pgTable("users", {
  id: varchar({ length: 255 }).primaryKey().notNull(),
})

export const serversTable = pgTable("servers", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  name: varchar({ length: 255 }).notNull(),
  ...timestamps,
})

export const userRelations = relations(usersTable, ({ many }) => ({
  servers: many(serversTable),
}))

export const serversRelations = relations(serversTable, ({ many }) => ({
  points: many(pointsTable),
  users: many(usersTable),
}))

export const pointsTable = pgTable("points", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  label: varchar({ length: 255 }).notNull(),
  x: integer().notNull(),
  y: integer().notNull(),
  z: integer().notNull(),
  serverId: integer().notNull(),
  ...timestamps,
})

export const pointsRelations = relations(pointsTable, ({ one }) => ({
  server: one(serversTable, {
    fields: [pointsTable.serverId],
    references: [serversTable.id],
  }),
}))

export const userServersTable = pgTable(
  "user_servers",
  {
    userId: varchar("user_id", { length: 255 })
      .notNull()
      .references(() => usersTable.id),
    serverId: integer("server_id")
      .notNull()
      .references(() => serversTable.id),
  },
  (t) => [
    primaryKey({
      columns: [t.userId, t.serverId],
      name: "user_servers_pk", // Optional name for the primary key constraint
    }),
  ],
)

export const userServersRelations = relations(userServersTable, ({ one }) => ({
  user: one(usersTable, {
    fields: [userServersTable.userId],
    references: [usersTable.id],
  }),
  server: one(serversTable, {
    fields: [userServersTable.serverId],
    references: [serversTable.id],
  }),
}))
