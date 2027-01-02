// From Infrastructure
import config from "#infrastructure/runtime/config.js";
import { RECAPTCHA_INFRA_ERROR_CODES, recaptchaInfraErr } from "#infrastructure/integrations/captcha/recaptcha/recaptcha.errors.js";

// From Shared
import { ok } from "#shared/result/result.js";

type Assessment = {
    tokenProperties?: {
        valid?: boolean;
        action?: string;
        invalidReason?: string;
    };
    riskAnalysis?: {
        score?: number;
    };
};

export const verifyRecaptcha = async (token: string, expectedAction: string, minScore = 0.5) => {
    const { recaptchaProjectId, recaptchaSiteKey, recaptchaApiKey } = config;

    if (!recaptchaProjectId) return recaptchaInfraErr(RECAPTCHA_INFRA_ERROR_CODES.RECAPTCHA_MISSING_PROJECT_ID);
    if (!recaptchaSiteKey) return recaptchaInfraErr(RECAPTCHA_INFRA_ERROR_CODES.RECAPTCHA_MISSING_SITE_KEY);
    if (!recaptchaApiKey) return recaptchaInfraErr(RECAPTCHA_INFRA_ERROR_CODES.RECAPTCHA_MISSING_API_KEY);
    if (!token) return recaptchaInfraErr(RECAPTCHA_INFRA_ERROR_CODES.RECAPTCHA_MISSING_TOKEN);

    const url = `https://recaptchaenterprise.googleapis.com/v1/projects/${recaptchaProjectId}/assessments?key=${recaptchaApiKey}`;

    let response: Response;
    try {
        response = await fetch(url, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                event: {
                    token,
                    siteKey: recaptchaSiteKey,
                    expectedAction,
                },
            }),
        });
    } catch (error) {
        return recaptchaInfraErr(RECAPTCHA_INFRA_ERROR_CODES.RECAPTCHA_API_REQUEST_FAILED, undefined, undefined, { operation: "request", error });
    }

    if (!response.ok) {
        let body: string;
        try {
            body = await response.text();
        } catch (error) {
            return recaptchaInfraErr(RECAPTCHA_INFRA_ERROR_CODES.RECAPTCHA_API_ERROR_RESPONSE_READ_FAILED, undefined, undefined, { operation: "error-response", status: response.status, error });
        }
        return recaptchaInfraErr(
            RECAPTCHA_INFRA_ERROR_CODES.RECAPTCHA_API_RESPONSE_FAILED,
            undefined,
            undefined,
            { operation: "response", status: response.status, body },
        );
    }

    let responseData: unknown;
    try {
        responseData = await response.json();
    } catch (error) {
        const code = error instanceof SyntaxError
            ? RECAPTCHA_INFRA_ERROR_CODES.RECAPTCHA_API_RESPONSE_INVALID_JSON
            : RECAPTCHA_INFRA_ERROR_CODES.RECAPTCHA_API_RESPONSE_READ_FAILED;
        return recaptchaInfraErr(code, undefined, undefined, { operation: "response-json", error });
    }
    if (typeof responseData !== "object" || responseData === null || Array.isArray(responseData)) {
        return recaptchaInfraErr(RECAPTCHA_INFRA_ERROR_CODES.RECAPTCHA_API_RESPONSE_INVALID_FORMAT);
    }
    const assessment = responseData as Assessment;
    const { tokenProperties, riskAnalysis } = assessment;

    if (!tokenProperties) {
        return recaptchaInfraErr(RECAPTCHA_INFRA_ERROR_CODES.RECAPTCHA_API_RESPONSE_UNDEFINED_TOKEN_PROPERTIES);
    }

    if (typeof tokenProperties.valid !== "boolean") {
        return recaptchaInfraErr(RECAPTCHA_INFRA_ERROR_CODES.RECAPTCHA_API_RESPONSE_INVALID_TOKEN_VALIDITY);
    }

    if (!tokenProperties.valid) {
        if (tokenProperties.invalidReason === "EXPIRED") {
            return recaptchaInfraErr(RECAPTCHA_INFRA_ERROR_CODES.RECAPTCHA_API_RESPONSE_EXPIRED_TOKEN);
        }

        if (tokenProperties.invalidReason === "DUPE") {
            return recaptchaInfraErr(RECAPTCHA_INFRA_ERROR_CODES.RECAPTCHA_API_RESPONSE_DUPLICATED_TOKEN);
        }

        return recaptchaInfraErr(
            RECAPTCHA_INFRA_ERROR_CODES.RECAPTCHA_API_RESPONSE_INVALID_TOKEN,
            undefined,
            undefined,
            `Motivul pentru care token-ul este invalid: ${tokenProperties.invalidReason}.`,
        );
    }

    if (expectedAction && tokenProperties.action !== expectedAction) {
        return recaptchaInfraErr(
            RECAPTCHA_INFRA_ERROR_CODES.RECAPTCHA_API_RESPONSE_ACTION_MISMATCH,
            undefined,
            undefined,
            `Acțiunea declarată în token (${tokenProperties.action}) diferă de actiunea declarată pe server (${expectedAction}).`,
        );
    }

    if (!riskAnalysis) {
        return recaptchaInfraErr(RECAPTCHA_INFRA_ERROR_CODES.RECAPTCHA_API_RESPONSE_UNDEFINED_RISK_ANALYSIS);
    }

    if (typeof riskAnalysis.score !== "number" || !Number.isFinite(riskAnalysis.score) || riskAnalysis.score < 0 || riskAnalysis.score > 1) {
        return recaptchaInfraErr(RECAPTCHA_INFRA_ERROR_CODES.RECAPTCHA_API_RESPONSE_INVALID_SCORE);
    }

    if (riskAnalysis.score < minScore) {
        return recaptchaInfraErr(
            RECAPTCHA_INFRA_ERROR_CODES.RECAPTCHA_API_RESPONSE_LOW_SCORE,
            undefined,
            undefined,
            `Scorul reCAPTCHA (${riskAnalysis?.score}) indică o activitate suspectă.`,
        );
    }

    // console.log(`Recaptcha OK (scor: ${riskAnalysis.score})`);
    return ok(true);
};
