import { Request, Response, NextFunction } from "express";
import isAuthorized from "../src/api/v1/middleware/authorize";
import { AuthorizationError } from "../src/api/v1/errors/errors";
import { MiddlewareFunction } from "../src/api/v1/types/expressTypes";

describe("isAuthorized middleware", () => {
    let mockRequest: Partial<Request>;
    let mockResponse: Partial<Response>;
    let nextFunction: jest.Mock;

    beforeEach(() => {
        mockRequest = { params: {} };
        mockResponse = { locals: {} };
        nextFunction = jest.fn();
    });

    it("should call next() when the user has an allowed role", () => {
        mockResponse.locals = { uid: "user123", role: "admin" };
        const middleware: MiddlewareFunction = isAuthorized({ hasRole: ["admin", "manager"] });

        middleware(mockRequest as Request, mockResponse as Response, nextFunction as NextFunction);

        expect(nextFunction).toHaveBeenCalledWith();
    });

    it("should pass INSUFFICIENT_ROLE to next() when the role is not allowed", () => {
        mockResponse.locals = { uid: "user123", role: "user" };
        const middleware: MiddlewareFunction = isAuthorized({ hasRole: ["admin"] });

        middleware(mockRequest as Request, mockResponse as Response, nextFunction as NextFunction);

        const error: AuthorizationError = nextFunction.mock.calls[0][0];
        expect(error).toBeInstanceOf(AuthorizationError);
        expect(error.message).toBe("Forbidden: Insufficient role");
        expect(error.code).toBe("INSUFFICIENT_ROLE");
        expect(error.statusCode).toBe(403);
    });

    it("should pass ROLE_NOT_FOUND to next() when the user has no role", () => {
        mockResponse.locals = { uid: "user123" };
        const middleware: MiddlewareFunction = isAuthorized({ hasRole: ["admin"] });

        middleware(mockRequest as Request, mockResponse as Response, nextFunction as NextFunction);

        const error: AuthorizationError = nextFunction.mock.calls[0][0];
        expect(error.message).toBe("Forbidden: No role found");
        expect(error.code).toBe("ROLE_NOT_FOUND");
        expect(error.statusCode).toBe(403);
    });

    it("should call next() for the same user when allowSameUser is true", () => {
        mockRequest.params = { id: "user123" };
        mockResponse.locals = { uid: "user123", role: "user" };
        const middleware: MiddlewareFunction = isAuthorized({ hasRole: ["admin"], allowSameUser: true });

        middleware(mockRequest as Request, mockResponse as Response, nextFunction as NextFunction);

        expect(nextFunction).toHaveBeenCalledWith();
    });

    it("should deny the same user when allowSameUser is false", () => {
        mockRequest.params = { id: "user123" };
        mockResponse.locals = { uid: "user123", role: "user" };
        const middleware: MiddlewareFunction = isAuthorized({ hasRole: ["admin"], allowSameUser: false });

        middleware(mockRequest as Request, mockResponse as Response, nextFunction as NextFunction);

        const error: AuthorizationError = nextFunction.mock.calls[0][0];
        expect(error.code).toBe("INSUFFICIENT_ROLE");
    });
});
