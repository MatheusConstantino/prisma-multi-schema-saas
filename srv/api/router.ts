import { Router } from "express";
import { UsersController } from "@/api/controllers/users.controller";
import { databaseTenantMiddleware } from "@/api/middlewares/database.tenant.middleware";

const router = Router();
const usersController = new UsersController();

router.post("/users", databaseTenantMiddleware, (req, res) => usersController.createUser(req, res));
router.put("/users/:id", databaseTenantMiddleware, (req, res) => usersController.updateUser(req, res));
router.get("/users", databaseTenantMiddleware, (req, res) => usersController.listUsers(req, res));

router.get("/users-with-projects", databaseTenantMiddleware, usersController.listWithProjects.bind(usersController));


export default router;
