import { Request, Response } from "express";
import { UserBusines } from "@/busines/users/users.busines";
import { CrossSchemaUsersBusines } from "@/busines/users/users.cross.schema.busines";
import { PostgresUsersRepository } from "@/repositories/postgres/users.repository";
import { CrossSchemaRepository } from "@/repositories/postgres/cross.schema.users.repository";
import {
	createUserSchema,
	updateUserSchema,
} from "@/api/schemas/users.schemas";
import APIErrorHandler from "@/api/schemas/error.handler";

export class UsersController {
	async createUser(req: Request, res: Response) {
		try {
			const schema = req.tenantSchema;
			const repo = new PostgresUsersRepository(schema);
			const business = new UserBusines(repo);

			const parsedData = createUserSchema.parse(req.body);
			const user = await business.createUser(parsedData);

			res.status(201).json(user);
		} catch (err) {
			return APIErrorHandler(err, res);
		}
	}

	async updateUser(req: Request, res: Response) {
		try {
			const schema = req.tenantSchema;
			const repo = new PostgresUsersRepository(schema);
			const business = new UserBusines(repo);

			const parsedData = updateUserSchema.parse(req.body);
			const updatedUser = await business.updateUser(req.params.id, parsedData);

			res.json(updatedUser);
		} catch (err) {
			return APIErrorHandler(err, res);
		}
	}

	async listUsers(req: Request, res: Response) {
		try {
			const schema = req.tenantSchema;
			const repo = new PostgresUsersRepository(schema);
			const business = new UserBusines(repo);

			const { page, limit, filters = {}, orderBy = {} } = req.query;

			const users = await business.listUsers({
				page: Number(page) || 1,
				limit: Number(limit) || 10,
				rawFilters: filters as Record<string, any>,
				orderBy: orderBy as Record<string, "asc" | "desc">,
			});

			res.json(users);
		} catch (err) {
			return APIErrorHandler(err, res);
		}
	}

	async getUserById(req: Request, res: Response) {
		try {
			const schema = req.tenantSchema;
			const repo = new PostgresUsersRepository(schema);
			const business = new UserBusines(repo);

			const user = await business.getUserById(req.params.id);
			res.json(user);
		} catch (err) {
			return APIErrorHandler(err, res);
		}
	}

	async deleteUser(req: Request, res: Response) {
		try {
			const schema = req.tenantSchema;
			const repo = new PostgresUsersRepository(schema);
			const business = new UserBusines(repo);

			await business.deleteUser(req.params.id);
			res.status(204).send();
		} catch (err) {
			return APIErrorHandler(err, res);
		}
	}

	async listWithProjects(req: Request, res: Response) {
		try {
			const tenantSchema = req.tenantSchema;
			const joinSchema = req.joinSchema;
			const repo = new CrossSchemaRepository(tenantSchema);
			const business = new CrossSchemaUsersBusines(repo);

			const result = await business.findUsersWithProjects(joinSchema);
			res.json(result);
		} catch (err) {
			return APIErrorHandler(err, res);
		}
	}
}
