import { Request, Response, NextFunction } from "express";
import { auth } from "../../../config/firebaseConfig";
import { successResponse } from "../models/responseModel";
import { ServiceError } from "../errors/errors";
import { ROLES, Role } from "../models/authorizationOptions";
import { HTTP_STATUS } from "../../../constants/httpConstants";

export const setCustomClaims = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const { uid, claims } = (req.body ?? {}) as {
            uid?: unknown;
            claims?: { role?: unknown };
        };

        if (typeof uid !== "string" || uid.trim() === "") {
            throw new ServiceError("uid is required", "VALIDATION_ERROR", HTTP_STATUS.BAD_REQUEST);
        }
        if (!claims || !ROLES.includes(claims.role as Role)) {
            throw new ServiceError(
                `claims.role must be one of: ${ROLES.join(", ")}`,
                "VALIDATION_ERROR",
                HTTP_STATUS.BAD_REQUEST
            );
        }

        await auth.setCustomUserClaims(uid, { role: claims.role });
        res.status(HTTP_STATUS.OK).json(
            successResponse(
                { uid, role: claims.role },
                `Custom claims set for user: ${uid}. User must obtain a new token for changes to take effect.`
            )
        );
    } catch (error: unknown) {
        next(error);
    }
};
