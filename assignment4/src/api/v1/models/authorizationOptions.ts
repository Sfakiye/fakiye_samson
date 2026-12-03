export type Role = "admin" | "manager" | "user";

export const ROLES: Role[] = ["admin", "manager", "user"];

export interface AuthorizationOptions {
    hasRole: Role[];
    allowSameUser?: boolean;
}
