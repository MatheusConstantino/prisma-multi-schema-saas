import { IUserProject } from "@/entities/projects.entity";

export interface ICrossSchemaUsersRepository {
	findUsersWithProjects(joinSchema?: string): Promise<IUserProject[]>; 
}
