export const HTTP_CODES = {
    // 2xx Success
    OK: 200,
    CREATED: 201,
    ACCEPTED: 202,
    NO_CONTENT: 204,

    // 4xx Client errors
    BAD_REQUEST: 400,
    UNAUTHORIZED: 401,
    FORBIDDEN: 403,
    NOT_FOUND: 404,
    // METHOD_NOT_ALLOWED: 405,
    // NOT_ACCEPTABLE: 406,
    REQUEST_TIMEOUT: 408,
    CONFLICT: 409,
    GONE: 410,
    PRECONDITION_FAILED: 412,
    // PAYLOAD_TOO_LARGE: 413,
    // UNSUPPORTED_MEDIA_TYPE: 415,
    UNPROCESSABLE_ENTITY: 422,
    TOO_MANY_REQUESTS: 429,

    // 5xx Server errors
    INTERNAL_SERVER_ERROR: 500,
    // NOT_IMPLEMENTED: 501,
    BAD_GATEWAY: 502,
    // SERVICE_UNAVAILABLE: 503,
    // GATEWAY_TIMEOUT: 504,
    // NETWORK_AUTHENTICATION_REQUIRED: 511,
} as const;

export type HttpCode = (typeof HTTP_CODES)[keyof typeof HTTP_CODES]; // 400 | 401 | 403 | ...

export type HttpCodeDetail = {
    httpCode: HttpCode;
    title: string;
};

export const HttpCodeDetails: Record<HttpCode, HttpCodeDetail> = {
    // 2xx Success
    [HTTP_CODES.OK]: {
        httpCode: HTTP_CODES.OK, // 200
        title: "200 - OK",
    },
    [HTTP_CODES.CREATED]: {
        httpCode: HTTP_CODES.CREATED, // 201
        title: "201 - Creat",
    },
    [HTTP_CODES.ACCEPTED]: {
        httpCode: HTTP_CODES.ACCEPTED, // 202
        title: "202 - Acceptat",
    },
    [HTTP_CODES.NO_CONTENT]: {
        httpCode: HTTP_CODES.NO_CONTENT, // 204
        title: "204 - Fără conținut",
    },

    // 4xx Client errors
    [HTTP_CODES.BAD_REQUEST]: {
        httpCode: HTTP_CODES.BAD_REQUEST,
        title: "400 - Cerere invalidă",
    },
    [HTTP_CODES.UNAUTHORIZED]: {
        httpCode: HTTP_CODES.UNAUTHORIZED,
        title: "401 - Neautentificat",
    },
    [HTTP_CODES.FORBIDDEN]: {
        httpCode: HTTP_CODES.FORBIDDEN,
        title: "403 - Neautorizat",
    },
    [HTTP_CODES.NOT_FOUND]: {
        httpCode: HTTP_CODES.NOT_FOUND,
        title: "404 - Negăsit",
    },
    [HTTP_CODES.REQUEST_TIMEOUT]: {
        httpCode: HTTP_CODES.REQUEST_TIMEOUT,
        title: "408 - Timp de așteptare depășit",
    },
    [HTTP_CODES.CONFLICT]: {
        httpCode: HTTP_CODES.CONFLICT,
        title: "409 - Conflict",
    },
    [HTTP_CODES.GONE]: {
        httpCode: HTTP_CODES.GONE,
        title: "410 - Dispărut",
    },
    [HTTP_CODES.PRECONDITION_FAILED]: {
        httpCode: HTTP_CODES.PRECONDITION_FAILED,
        title: "412 - Precondiție eșuată",
    },
    [HTTP_CODES.UNPROCESSABLE_ENTITY]: {
        httpCode: HTTP_CODES.UNPROCESSABLE_ENTITY,
        title: "422 - Entitate neprocesabilă",
    },
    [HTTP_CODES.TOO_MANY_REQUESTS]: {
        httpCode: HTTP_CODES.TOO_MANY_REQUESTS,
        title: "429 - Prea multe cereri",
    },

    // 5xx Server errors
    [HTTP_CODES.INTERNAL_SERVER_ERROR]: {
        httpCode: HTTP_CODES.INTERNAL_SERVER_ERROR,
        title: "500 - Eroare internă a serverului",
    },
    [HTTP_CODES.BAD_GATEWAY]: {
        httpCode: HTTP_CODES.BAD_GATEWAY,
        title: "502 - Poartă defectuoasă",
    },
};

export const getErrorViewTitle = (httpCode: HttpCode): string => {
    const record = HttpCodeDetails[httpCode];
    return record ? record.title : "Eroare";
};
