import { IUser } from "@/entities/users.entity";

export interface IUsersRepository {
  create(data: Omit<IUser, "id" | "createdAt">): Promise<IUser>;
  findAll(params?: {
    page?: number;
    limit?: number;
    rawFilters?: Record<string, any>;
    orderBy?: Record<string, "asc" | "desc">;
  }): Promise<{ data: IUser[]; total: number; page: number; totalPages: number }>;
  findById(id: string): Promise<IUser | null>;
  findByEmail(email: string): Promise<IUser | null>; 
  update(id: string, data: Partial<IUser>): Promise<IUser>;
  delete(id: string): Promise<void>;
}
