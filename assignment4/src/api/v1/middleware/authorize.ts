import { Request, Response, NextFunction } from "express";
import { AuthorizationOptions, Role } from "../models/authorizationOptions";
import { MiddlewareFunction } from "../types/expressTypes";
import { AuthorizationError } from "../errors/errors";

const isAuthorized = (opts: AuthorizationOptions): MiddlewareFunction => {
    return (req: Request, res: Response, next: NextFunction): void => {
        try {
            const role: Role | undefined = res.locals.role;
            const uid: string | undefined = res.locals.uid;
            const id: string | undefined =
                typeof req.params.id === "string" ? req.params.id : undefined;

            if (opts.allowSameUser && id && uid === id) {
                next();
                return;
            }

            if (!role) {
                throw new AuthorizationError(
                    "Forbidden: No role found",
                    "ROLE_NOT_FOUND"
                );
            }

            if (opts.hasRole.includes(role)) {
                next();
                return;
            }

            throw new AuthorizationError(
                "Forbidden: Insufficient role",
                "INSUFFICIENT_ROLE"
            );
        } catch (error: unknown) {
            next(error);
        }
    };
};

export default isAuthorized;
