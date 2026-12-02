export interface SuccessResponse<T> {
    success: true;
    message?: string;
    data?: T;
}

export interface ErrorResponse {
    success: false;
    error: {
        message: string;
        code: string;
    };
    timestamp: string;
}

export const successResponse = <T>(
    data?: T,
    message?: string
): SuccessResponse<T> => ({
    success: true,
    message,
    data,
});

export const errorResponse = (message: string, code: string): ErrorResponse => ({
    success: false,
    error: {
        message,
        code,
    },
    timestamp: new Date().toISOString(),
});
