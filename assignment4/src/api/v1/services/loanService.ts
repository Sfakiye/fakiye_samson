import { loans } from "../data/loanData";
import { Loan, CreateLoanInput, UpdateLoanInput } from "../models/loanModel";
import { ServiceError } from "../errors/errors";
import { HTTP_STATUS } from "../../../constants/httpConstants";

const loanNotFound = (): ServiceError =>
    new ServiceError("Loan application not found", "LOAN_NOT_FOUND", HTTP_STATUS.NOT_FOUND);

const nextId = (): number =>
    loans.reduce((max: number, loan: Loan) => Math.max(max, loan.id), 0) + 1;

export const getAllLoans = (): Loan[] => [...loans];

export const getLoanById = (id: number): Loan => {
    const loan: Loan | undefined = loans.find((item: Loan) => item.id === id);
    if (!loan) {
        throw loanNotFound();
    }
    return loan;
};

export const createLoan = (input: CreateLoanInput): Loan => {
    const loan: Loan = {
        id: nextId(),
        applicant: input.applicant,
        amount: input.amount,
        status: input.status ?? "pending",
        createdAt: new Date().toISOString(),
    };
    loans.push(loan);
    return loan;
};

export const updateLoan = (id: number, updates: UpdateLoanInput): Loan => {
    const loan: Loan = getLoanById(id);
    Object.assign(loan, updates);
    return loan;
};

export const deleteLoan = (id: number): void => {
    const index: number = loans.findIndex((item: Loan) => item.id === id);
    if (index === -1) {
        throw loanNotFound();
    }
    loans.splice(index, 1);
};
