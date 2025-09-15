import { IUsersRepository } from "../interface/users.repository.interface";
import { IUser } from "@/entities/users.entity";
import { getPrismaClient } from "@/libs/prisma/client";

export class PostgresUsersRepository implements IUsersRepository {
	constructor(private schema: string) {}

	private get prisma() {
		return getPrismaClient(this.schema);
	}

	async create(data: Omit<IUser, "id" | "createdAt">): Promise<IUser> {
		return this.prisma.user.create({ data });
	}

	async findAll(params?: {
		page?: number;
		limit?: number;
		where?: Record<string, any>;
		orderBy?: Record<string, "asc" | "desc">;
	}) {
		const page = params?.page ?? 1;
		const limit = params?.limit ?? 10;
		const where = params?.where ?? {};
		const orderBy = params?.orderBy ?? { createdAt: "desc" };

		const [data, total] = await Promise.all([
			this.prisma.user.findMany({
				where,
				skip: (page - 1) * limit,
				take: limit,
				orderBy,
			}),
			this.prisma.user.count({ where }),
		]);

		return {
			data,
			total,
			page,
			totalPages: Math.ceil(total / limit),
		};
	}

	async findById(id: string): Promise<IUser | null> {
		return this.prisma.user.findUnique({ where: { id } });
	}
	async findByEmail(email: string): Promise<IUser | null> {
		return this.prisma.user.findFirst({ where: { email } });
	}

	async update(id: string, data: Partial<IUser>): Promise<IUser> {
		return this.prisma.user.update({ where: { id }, data });
	}

	async delete(id: string): Promise<void> {
		await this.prisma.user.delete({ where: { id } });
	}
}
