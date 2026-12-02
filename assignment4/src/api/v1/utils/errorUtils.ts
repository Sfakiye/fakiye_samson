export const getErrorMessage = (error: unknown): string => {
    if (error instanceof Error) {
        return error.message;
    }
    return String(error);
};

export const getErrorCode = (error: unknown): string => {
    if (error instanceof Error && "code" in error) {
        const code: unknown = (error as { code: unknown }).code;
        if (typeof code === "string" && code.length > 0) {
            return code;
        }
    }
    return "UNKNOWN_ERROR";
};
