import { Response } from "express";
import { ZodError } from "zod";
import { Prisma } from "@prisma/client";

export default function APIErrorHandler(err: unknown, res: Response) {
	console.error(err);

	if (err instanceof ZodError) {
		return res.status(400).json({
			message: "Invalid request data",
			errors: err.issues.map((issue) => ({
				path: issue.path.join("."),
				message: issue.message,
			})),
		});
	}

	if (err instanceof Prisma.PrismaClientKnownRequestError) {
			return res.status(409).json({
				message: `Violação de integridade: ${err.meta?.target}`,
			});
		}

	if (err instanceof Error) {
		return res.status(500).json({
			message: "Internal server error",
			error: err.message,
		});
	}

	return res.status(500).json({
		message: "Erro desconhecido",
	});
}
