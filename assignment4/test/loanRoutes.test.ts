import request from "supertest";
import app from "../src/app";
import { resetLoans } from "../src/api/v1/data/loanData";

describe("Loan routes", () => {
    beforeEach(() => {
        resetLoans();
    });

    it("GET /api/v1/loans should return all sample loans", async () => {
        const response: request.Response = await request(app).get("/api/v1/loans");

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.data).toHaveLength(4);
    });

    it("GET /api/v1/loans/:id should return one loan", async () => {
        const response: request.Response = await request(app).get("/api/v1/loans/2");

        expect(response.status).toBe(200);
        expect(response.body.data.applicant).toBe("Sarah Johnson");
    });

    it("GET /api/v1/loans/:id should return 404 for an unknown id", async () => {
        const response: request.Response = await request(app).get("/api/v1/loans/99");

        expect(response.status).toBe(404);
        expect(response.body).toMatchObject({
            success: false,
            error: { code: "LOAN_NOT_FOUND" },
            timestamp: expect.any(String),
        });
    });

    it("POST /api/v1/loans should create a pending loan", async () => {
        const response: request.Response = await request(app)
            .post("/api/v1/loans")
            .send({ applicant: "Test User", amount: 75000 });

        expect(response.status).toBe(201);
        expect(response.body.data).toMatchObject({
            id: "5",
            applicant: "Test User",
            amount: 75000,
            status: "pending",
        });
    });

    it("POST /api/v1/loans should return 400 when applicant is missing", async () => {
        const response: request.Response = await request(app)
            .post("/api/v1/loans")
            .send({ amount: 75000 });

        expect(response.status).toBe(400);
        expect(response.body.error.code).toBe("VALIDATION_ERROR");
    });

    it("PUT /api/v1/loans/:id should update the loan status", async () => {
        const response: request.Response = await request(app)
            .put("/api/v1/loans/1")
            .send({ status: "under_review" });

        expect(response.status).toBe(200);
        expect(response.body.data.status).toBe("under_review");
    });

    it("DELETE /api/v1/loans/:id should remove the loan", async () => {
        const deleteResponse: request.Response = await request(app).delete("/api/v1/loans/1");
        const getResponse: request.Response = await request(app).get("/api/v1/loans/1");

        expect(deleteResponse.status).toBe(200);
        expect(getResponse.status).toBe(404);
    });
});
