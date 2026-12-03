import { Request, Response, NextFunction } from "express";
import * as loanService from "../services/loanService";
import {
    Loan,
    LoanStatus,
    LOAN_STATUSES,
    CreateLoanInput,
    UpdateLoanInput,
} from "../models/loanModel";
import { successResponse } from "../models/responseModel";
import { ServiceError } from "../errors/errors";
import { HTTP_STATUS } from "../../../constants/httpConstants";

const validationError = (message: string): ServiceError =>
    new ServiceError(message, "VALIDATION_ERROR", HTTP_STATUS.BAD_REQUEST);

const isLoanStatus = (value: unknown): value is LoanStatus =>
    typeof value === "string" && LOAN_STATUSES.includes(value as LoanStatus);

const loanIdFrom = (req: Request): number => Number(req.params.id);

const parseCreateInput = (body: unknown): CreateLoanInput => {
    const { applicant, amount, status } = (body ?? {}) as Record<string, unknown>;
    if (typeof applicant !== "string" || applicant.trim() === "") {
        throw validationError("Applicant is required");
    }
    if (typeof amount !== "number" || amount <= 0) {
        throw validationError("Amount must be a positive number");
    }
    if (status !== undefined && !isLoanStatus(status)) {
        throw validationError(`Status must be one of: ${LOAN_STATUSES.join(", ")}`);
    }
    return { applicant: applicant.trim(), amount, status };
};

const parseUpdateInput = (body: unknown): UpdateLoanInput => {
    const { applicant, amount, status } = (body ?? {}) as Record<string, unknown>;
    const updates: UpdateLoanInput = {};
    if (applicant !== undefined) {
        if (typeof applicant !== "string" || applicant.trim() === "") {
            throw validationError("Applicant must be a non-empty string");
        }
        updates.applicant = applicant.trim();
    }
    if (amount !== undefined) {
        if (typeof amount !== "number" || amount <= 0) {
            throw validationError("Amount must be a positive number");
        }
        updates.amount = amount;
    }
    if (status !== undefined) {
        if (!isLoanStatus(status)) {
            throw validationError(`Status must be one of: ${LOAN_STATUSES.join(", ")}`);
        }
        updates.status = status;
    }
    if (Object.keys(updates).length === 0) {
        throw validationError("At least one field must be provided to update");
    }
    return updates;
};

export const getAllLoans = (
    _req: Request,
    res: Response,
    next: NextFunction
): void => {
    try {
        const loans: Loan[] = loanService.getAllLoans();
        res.status(HTTP_STATUS.OK).json({
            message: "Loan applications retrieved",
            count: loans.length,
            data: loans,
        });
    } catch (error: unknown) {
        next(error);
    }
};

export const getLoanById = (
    req: Request,
    res: Response,
    next: NextFunction
): void => {
    try {
        const loan: Loan = loanService.getLoanById(loanIdFrom(req));
        res.status(HTTP_STATUS.OK).json(successResponse(loan, "Loan application retrieved"));
    } catch (error: unknown) {
        next(error);
    }
};

export const createLoan = (
    req: Request,
    res: Response,
    next: NextFunction
): void => {
    try {
        const loan: Loan = loanService.createLoan(parseCreateInput(req.body));
        res.status(HTTP_STATUS.CREATED).json(successResponse(loan, "Loan application created"));
    } catch (error: unknown) {
        next(error);
    }
};

export const updateLoan = (
    req: Request,
    res: Response,
    next: NextFunction
): void => {
    try {
        const loan: Loan = loanService.updateLoan(loanIdFrom(req), parseUpdateInput(req.body));
        res.status(HTTP_STATUS.OK).json(successResponse(loan, "Loan application updated"));
    } catch (error: unknown) {
        next(error);
    }
};

export const deleteLoan = (
    req: Request,
    res: Response,
    next: NextFunction
): void => {
    try {
        loanService.deleteLoan(loanIdFrom(req));
        res.status(HTTP_STATUS.OK).json(successResponse(undefined, "Loan application deleted"));
    } catch (error: unknown) {
        next(error);
    }
};
