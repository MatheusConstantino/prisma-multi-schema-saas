declare namespace Express {
  export interface Request {
    tenantSchema?: string;
    joinSchema?: string | null;
  }
}