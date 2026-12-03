import { Request, Response, NextFunction } from "express";
import { UserRecord } from "firebase-admin/auth";
import { auth } from "../../../config/firebaseConfig";
import { successResponse } from "../models/responseModel";
import { ServiceError } from "../errors/errors";
import { getErrorCode } from "../utils/errorUtils";
import { HTTP_STATUS } from "../../../constants/httpConstants";

export const getUserDetails = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const user: UserRecord = await auth.getUser(String(req.params.id));
        res.status(HTTP_STATUS.OK).json(successResponse(user, "User retrieved"));
    } catch (error: unknown) {
        if (getErrorCode(error) === "auth/user-not-found") {
            next(new ServiceError("User not found", "USER_NOT_FOUND", HTTP_STATUS.NOT_FOUND));
            return;
        }
        next(error);
    }
};
