import { Request, Response, NextFunction } from "express";
import errorHandler from "../src/api/v1/middleware/errorHandler";
import { AuthenticationError, AuthorizationError } from "../src/api/v1/errors/errors";

describe("errorHandler middleware", () => {
    let mockResponse: Partial<Response>;
    let statusMock: jest.Mock;
    let jsonMock: jest.Mock;

    beforeEach(() => {
        jsonMock = jest.fn();
        statusMock = jest.fn().mockReturnValue({ json: jsonMock });
        mockResponse = { status: statusMock };
        jest.spyOn(console, "error").mockImplementation(() => undefined);
    });

    afterEach(() => {
        jest.restoreAllMocks();
    });

    it("should respond 401 with the error code for an AuthenticationError", () => {
        errorHandler(
            new AuthenticationError("Unauthorized: No token provided", "TOKEN_NOT_FOUND"),
            {} as Request,
            mockResponse as Response,
            jest.fn() as NextFunction
        );

        expect(statusMock).toHaveBeenCalledWith(401);
        expect(jsonMock).toHaveBeenCalledWith({
            success: false,
            error: { message: "Unauthorized: No token provided", code: "TOKEN_NOT_FOUND" },
            timestamp: expect.any(String),
        });
    });

    it("should respond 403 with the error code for an AuthorizationError", () => {
        errorHandler(
            new AuthorizationError("Forbidden: Insufficient role", "INSUFFICIENT_ROLE"),
            {} as Request,
            mockResponse as Response,
            jest.fn() as NextFunction
        );

        expect(statusMock).toHaveBeenCalledWith(403);
        expect(jsonMock.mock.calls[0][0].error.code).toBe("INSUFFICIENT_ROLE");
    });

    it("should respond 500 with a generic message for an unexpected error", () => {
        errorHandler(
            new Error("Database exploded"),
            {} as Request,
            mockResponse as Response,
            jest.fn() as NextFunction
        );

        expect(statusMock).toHaveBeenCalledWith(500);
        expect(jsonMock.mock.calls[0][0].error).toEqual({
            message: "An unexpected error occurred",
            code: "UNKNOWN_ERROR",
        });
    });
});
