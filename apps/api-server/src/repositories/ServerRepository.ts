import { IServerRepository } from "../interfaces/IServerRepository"
import { db } from "../db"
import { userServersTable } from "../db/schema"
import { eq } from "drizzle-orm"

export class ServerRepository implements IServerRepository {
  async getServers(userId: string) {
    const userServers = await db.query.userServersTable.findMany({
      where: eq(userServersTable.userId, userId),
      with: {
        server: true,
      },
    })

    return userServers.map((userServer) => userServer.server)
  }
}
