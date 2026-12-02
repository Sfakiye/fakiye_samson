export type LoanStatus =
    | "pending"
    | "under_review"
    | "flagged"
    | "approved"
    | "rejected";

export const LOAN_STATUSES: LoanStatus[] = [
    "pending",
    "under_review",
    "flagged",
    "approved",
    "rejected",
];

export interface Loan {
    id: string;
    applicant: string;
    amount: number;
    status: LoanStatus;
    createdAt: string;
    updatedAt: string;
}

export interface CreateLoanInput {
    applicant: string;
    amount: number;
    status?: LoanStatus;
}

export type UpdateLoanInput = Partial<Pick<Loan, "applicant" | "amount" | "status">>;
