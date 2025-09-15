import { Request, Response, NextFunction } from "express";

export function databaseTenantMiddleware(
	req: Request,
	res: Response,
	next: NextFunction
) {
	const schema = (req.headers["x-tenant-schema"] as string) || "public";
	const joinSchema = (req.headers["x-join-schema"] as string) || null;

	req.tenantSchema = schema;
	req.joinSchema = joinSchema;

	next();
}
