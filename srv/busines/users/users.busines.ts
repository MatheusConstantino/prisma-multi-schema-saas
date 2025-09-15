import { IUsersRepository } from "@/repositories/interface/users.repository.interface";
import { CreateUserDTO, UpdateUserDTO } from "@/api/schemas/users.schemas";

export class UserBusines {
	constructor(private repo: IUsersRepository) {}

	async createUser(data: CreateUserDTO) {
		return this.repo.create(data);
	}

	async updateUser(id: string, data: UpdateUserDTO) {
		const existingUser = await this.repo.findById(id);
		if (!existingUser) {
			throw new Error("Usuário não encontrado");
		}

		if (data.email) {
			const existing = await this.repo.findByEmail(data.email);
			if (existing && existing.id !== id) {
				throw new Error("Email já cadastrado por outro usuário");
			}
		}

		return this.repo.update(id, data);
	}

	async listUsers(params: {
		page: number;
		limit: number;
		rawFilters?: Record<string, any>;
		orderBy?: Record<string, "asc" | "desc">;
	}) {
		const { page, limit, rawFilters, orderBy } = params;

		const where: Record<string, any> = {};
		if (rawFilters) {
			for (const key in rawFilters) {
				if (rawFilters[key] !== undefined && rawFilters[key] !== "") {
					where[key] = {
						contains: String(rawFilters[key]),
						mode: "insensitive",
					};
				}
			}
		}

		return this.repo.findAll({
			page,
			limit,
			where,
			orderBy: orderBy ?? { createdAt: "desc" },
		});
	}

	async getUserById(id: string) {
		const user = await this.repo.findById(id);
		if (!user) {
			throw new Error("Usuário não encontrado");
		}
		return user;
	}

	async deleteUser(id: string) {
		const existingUser = await this.repo.findById(id);
		if (!existingUser) {
			throw new Error("Usuário não encontrado");
		}
		await this.repo.delete(id);
	}
}
