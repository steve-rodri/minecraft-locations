import {
  CreatePointData,
  EditPointData,
  IPointRepository,
} from "../interfaces/IPointRepository"
import { db } from "../db"
import { pointsTable, userServersTable } from "../db/schema"
import { eq, and, inArray } from "drizzle-orm"

export class PointRepository implements IPointRepository {
  async getPoint(id: number, userId: string) {
    const serverIds = await this.getUserServerIds(userId)

    return db.query.pointsTable.findFirst({
      columns: {
        serverId: false,
      },
      where: and(
        eq(pointsTable.id, id),
        inArray(pointsTable.serverId, serverIds),
      ),
      with: {
        server: true,
      },
    })
  }

  async getPoints(serverId: number, userId: string) {
    const serverIds = await this.getUserServerIds(userId)

    return db.query.pointsTable.findMany({
      columns: {
        serverId: false,
      },
      where: and(
        eq(pointsTable.serverId, serverId),
        inArray(pointsTable.serverId, serverIds),
      ),
      with: {
        server: true,
      },
    })
  }

  async createPoint(data: CreatePointData, userId: string) {
    const serverIds = await this.getUserServerIds(userId)

    if (!serverIds.includes(data.serverId)) {
      throw new Error("User not authorized to create points for this server")
    }

    const point = await db.insert(pointsTable).values(data).returning()
    return this.getPoint(point[0].id, userId)
  }

  async editPoint(data: EditPointData, userId: string) {
    const existingPoint = await this.getPoint(data.id, userId)

    if (!existingPoint) {
      throw new Error("Point not found or user not authorized")
    }

    const { id, ...rest } = data
    const point = await db
      .update(pointsTable)
      .set(rest)
      .where(eq(pointsTable.id, id))
      .returning()
    return this.getPoint(point[0].id, userId)
  }

  async deletePoint(id: number, userId: string) {
    const existingPoint = await this.getPoint(id, userId)

    if (!existingPoint) {
      throw new Error("Point not found or user not authorized")
    }

    await db.delete(pointsTable).where(eq(pointsTable.id, id))
    return { success: true }
  }

  private async getUserServerIds(userId: string): Promise<number[]> {
    const userServers = await db.query.userServersTable.findMany({
      where: eq(userServersTable.userId, userId),
      columns: { serverId: true },
    })

    return userServers.map((userServer) => userServer.serverId)
  }
}
