import { loans } from "../data/loanData";
import { Loan, CreateLoanInput, UpdateLoanInput } from "../models/loanModel";
import { ServiceError } from "../errors/errors";
import { HTTP_STATUS } from "../../../constants/httpConstants";

const loanNotFound = (id: string): ServiceError =>
    new ServiceError(`Loan with id ${id} not found`, "LOAN_NOT_FOUND", HTTP_STATUS.NOT_FOUND);

const nextId = (): string =>
    String(loans.reduce((max: number, loan: Loan) => Math.max(max, Number(loan.id) || 0), 0) + 1);

export const getAllLoans = (): Loan[] => [...loans];

export const getLoanById = (id: string): Loan => {
    const loan: Loan | undefined = loans.find((item: Loan) => item.id === id);
    if (!loan) {
        throw loanNotFound(id);
    }
    return loan;
};

export const createLoan = (input: CreateLoanInput): Loan => {
    const now: string = new Date().toISOString();
    const loan: Loan = {
        id: nextId(),
        applicant: input.applicant,
        amount: input.amount,
        status: input.status ?? "pending",
        createdAt: now,
        updatedAt: now,
    };
    loans.push(loan);
    return loan;
};

export const updateLoan = (id: string, updates: UpdateLoanInput): Loan => {
    const loan: Loan = getLoanById(id);
    Object.assign(loan, updates, { updatedAt: new Date().toISOString() });
    return loan;
};

export const deleteLoan = (id: string): void => {
    const index: number = loans.findIndex((item: Loan) => item.id === id);
    if (index === -1) {
        throw loanNotFound(id);
    }
    loans.splice(index, 1);
};
