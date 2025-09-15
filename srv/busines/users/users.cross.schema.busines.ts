import { ICrossSchemaUsersRepository } from "@/repositories/interface/cross.schema.users.repository.interface";

export class CrossSchemaUsersBusines {
  constructor(private repo: ICrossSchemaUsersRepository) {}

  async findUsersWithProjects(joinSchema?: string) {
    return this.repo.findUsersWithProjects(joinSchema);
  }
}