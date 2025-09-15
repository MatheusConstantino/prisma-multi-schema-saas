import { getPrismaClient } from "@/libs/prisma/client";
import { ICrossSchemaUsersRepository } from "../interface/cross.schema.users.repository.interface";
import { IUserProject } from "@/entities/projects.entity";

export class CrossSchemaRepository implements ICrossSchemaUsersRepository {
	constructor(private schema: string = "public") {}

	private get prisma() {
		return getPrismaClient(this.schema);
	}

	async findUsersWithProjects(joinSchema?: string): Promise<IUserProject[]> {
		const secondary = joinSchema || "private";

		await this.prisma.$executeRawUnsafe(
			`SET search_path TO ${this.schema}, ${secondary};`
		);
		return this.prisma.$queryRawUnsafe<IUserProject[]>(`
  SELECT u.id, u.name, 
         p.id as project_id, p.name as project_name
  FROM ${this.schema}.users u
  JOIN ${secondary}.projects p ON p."userId" = u.id;
`);
	}
}
