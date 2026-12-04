import request from "supertest";
import app from "../src/app";
import { auth } from "../src/config/firebaseConfig";
import { resetLoans } from "../src/api/v1/data/loanData";

const BEARER: string = "Bearer test-token";

const signInAs = (role: string | undefined): void => {
    (auth.verifyIdToken as jest.Mock).mockResolvedValue({ uid: `${role}-uid`, role });
};

describe("Loan routes with authentication and authorization", () => {
    beforeEach(() => {
        resetLoans();
        signInAs("admin");
    });

    it("should return 401 TOKEN_NOT_FOUND when no token is sent", async () => {
        const response: request.Response = await request(app).get("/api/v1/loans");

        expect(response.status).toBe(401);
        expect(response.body.error.code).toBe("TOKEN_NOT_FOUND");
    });

    it("should return 401 TOKEN_INVALID when Firebase rejects the token", async () => {
        (auth.verifyIdToken as jest.Mock).mockRejectedValueOnce(new Error("bad token"));

        const response: request.Response = await request(app)
            .get("/api/v1/loans")
            .set("Authorization", "Bearer not-a-real-token");

        expect(response.status).toBe(401);
        expect(response.body.error).toEqual({
            message: "Unauthorized: Invalid token",
            code: "TOKEN_INVALID",
        });
    });

    it("should return 403 ROLE_NOT_FOUND when the user has no role", async () => {
        signInAs(undefined);

        const response: request.Response = await request(app)
            .get("/api/v1/loans")
            .set("Authorization", BEARER);

        expect(response.status).toBe(403);
        expect(response.body.error.code).toBe("ROLE_NOT_FOUND");
    });

    it("should let an officer get all loans", async () => {
        signInAs("officer");

        const response: request.Response = await request(app)
            .get("/api/v1/loans")
            .set("Authorization", BEARER);

        expect(response.status).toBe(200);
        expect(response.body.message).toBe("Loan applications retrieved");
        expect(response.body.count).toBe(4);
        expect(response.body.data[0].id).toBe(1);
    });

    it("should let an officer get one loan", async () => {
        signInAs("officer");

        const response: request.Response = await request(app)
            .get("/api/v1/loans/2")
            .set("Authorization", BEARER);

        expect(response.status).toBe(200);
        expect(response.body.data.applicant).toBe("Sarah Johnson");
    });

    it("should return 404 LOAN_NOT_FOUND for an unknown loan", async () => {
        const response: request.Response = await request(app)
            .get("/api/v1/loans/99")
            .set("Authorization", BEARER);

        expect(response.status).toBe(404);
        expect(response.body.error).toEqual({
            message: "Loan application not found",
            code: "LOAN_NOT_FOUND",
        });
    });

    it("should return 403 INSUFFICIENT_ROLE when an officer creates a loan", async () => {
        signInAs("officer");

        const response: request.Response = await request(app)
            .post("/api/v1/loans")
            .set("Authorization", BEARER)
            .send({ applicant: "Test User", amount: 75000 });

        expect(response.status).toBe(403);
        expect(response.body.error.code).toBe("INSUFFICIENT_ROLE");
    });

    it("should let a manager create a pending loan", async () => {
        signInAs("manager");

        const response: request.Response = await request(app)
            .post("/api/v1/loans")
            .set("Authorization", BEARER)
            .send({ applicant: "Test User", amount: 75000 });

        expect(response.status).toBe(201);
        expect(response.body.data).toMatchObject({
            id: 5,
            applicant: "Test User",
            amount: 75000,
            status: "pending",
        });
    });

    it("should return 400 VALIDATION_ERROR when applicant is missing", async () => {
        const response: request.Response = await request(app)
            .post("/api/v1/loans")
            .set("Authorization", BEARER)
            .send({ amount: 75000 });

        expect(response.status).toBe(400);
        expect(response.body.error.code).toBe("VALIDATION_ERROR");
    });

    it("should let a manager update a loan status", async () => {
        signInAs("manager");

        const response: request.Response = await request(app)
            .put("/api/v1/loans/1")
            .set("Authorization", BEARER)
            .send({ status: "under_review" });

        expect(response.status).toBe(200);
        expect(response.body.message).toBe("Loan application updated");
        expect(response.body.data.status).toBe("under_review");
    });

    it("should return 403 INSUFFICIENT_ROLE when a manager deletes a loan", async () => {
        signInAs("manager");

        const response: request.Response = await request(app)
            .delete("/api/v1/loans/2")
            .set("Authorization", BEARER);

        expect(response.status).toBe(403);
        expect(response.body.error.code).toBe("INSUFFICIENT_ROLE");
    });

    it("should let an admin delete a loan", async () => {
        const deleteResponse: request.Response = await request(app)
            .delete("/api/v1/loans/2")
            .set("Authorization", BEARER);
        const getResponse: request.Response = await request(app)
            .get("/api/v1/loans/2")
            .set("Authorization", BEARER);

        expect(deleteResponse.status).toBe(200);
        expect(getResponse.status).toBe(404);
    });
});
