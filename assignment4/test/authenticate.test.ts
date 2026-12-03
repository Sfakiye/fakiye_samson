import { Request, Response, NextFunction } from "express";
import authenticate from "../src/api/v1/middleware/authenticate";
import { auth } from "../src/config/firebaseConfig";
import { AuthenticationError } from "../src/api/v1/errors/errors";

describe("authenticate middleware", () => {
    let mockRequest: Partial<Request>;
    let mockResponse: Partial<Response>;
    let nextFunction: jest.Mock;

    beforeEach(() => {
        mockRequest = { headers: {} };
        mockResponse = { locals: {} };
        nextFunction = jest.fn();
    });

    it("should pass TOKEN_NOT_FOUND to next() when no token is provided", async () => {
        await authenticate(mockRequest as Request, mockResponse as Response, nextFunction as NextFunction);

        const error: AuthenticationError = nextFunction.mock.calls[0][0];
        expect(error).toBeInstanceOf(AuthenticationError);
        expect(error.message).toBe("Unauthorized: No token provided");
        expect(error.code).toBe("TOKEN_NOT_FOUND");
        expect(error.statusCode).toBe(401);
        expect(auth.verifyIdToken).not.toHaveBeenCalled();
    });

    it("should pass TOKEN_NOT_FOUND to next() when the header has no Bearer prefix", async () => {
        mockRequest.headers = { authorization: "InvalidFormat" };

        await authenticate(mockRequest as Request, mockResponse as Response, nextFunction as NextFunction);

        const error: AuthenticationError = nextFunction.mock.calls[0][0];
        expect(error.code).toBe("TOKEN_NOT_FOUND");
    });

    it("should pass TOKEN_INVALID to next() when Firebase rejects the token", async () => {
        mockRequest.headers = { authorization: "Bearer invalid-token" };
        (auth.verifyIdToken as jest.Mock).mockRejectedValueOnce(new Error("Decoding failed"));

        await authenticate(mockRequest as Request, mockResponse as Response, nextFunction as NextFunction);

        const error: AuthenticationError = nextFunction.mock.calls[0][0];
        expect(auth.verifyIdToken).toHaveBeenCalledWith("invalid-token");
        expect(error).toBeInstanceOf(AuthenticationError);
        expect(error.message).toBe("Unauthorized: Invalid token");
        expect(error.code).toBe("TOKEN_INVALID");
        expect(error.statusCode).toBe(401);
    });

    it("should store uid and role and call next() when the token is valid", async () => {
        mockRequest.headers = { authorization: "Bearer valid-token" };
        (auth.verifyIdToken as jest.Mock).mockResolvedValueOnce({ uid: "user123", role: "admin" });

        await authenticate(mockRequest as Request, mockResponse as Response, nextFunction as NextFunction);

        expect(auth.verifyIdToken).toHaveBeenCalledWith("valid-token");
        expect(mockResponse.locals).toEqual({ uid: "user123", role: "admin" });
        expect(nextFunction).toHaveBeenCalledWith();
    });
});
