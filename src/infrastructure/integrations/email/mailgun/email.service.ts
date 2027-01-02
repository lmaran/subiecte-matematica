// From Web
import { escapeHelper } from "#web/shared/helpers/escape.helper.js";

// From Infrastructure
import { getMailgunClient } from "#infrastructure/integrations/email/mailgun/mailgun.client.js";
import config from "#infrastructure/runtime/config.js";
import { EMAIL_INFRA_ERROR_CODES, emailInfraErr } from "#infrastructure/integrations/email/mailgun/email.errors.js";

// From Shared
import { AppError, ok, Result } from "#shared/result/result.js";

export type SendConfirmationEmailParams = {
    to: string;
    confirmToken: string;
    // baseUrl: string; // ex: "https://yourdomain.com"
    userName: string;
};

export type SendEmailForPasswordResetParams = {
    to: string;
    resetToken: string;
    // baseUrl: string; // ex: "https://yourdomain.com"
    userName: string;
};

// export type EmailService = {
//     sendConfirmationEmail: (params: SendConfirmationEmailParams) => Promise<Result<{ messageId: string }, AppError>>;
// };

const sendConfirmationEmail = async (params: SendConfirmationEmailParams): Promise<Result<{ messageId: string }, AppError>> => {
    let client: ReturnType<typeof getMailgunClient>;
    try {
        client = getMailgunClient();
    } catch (e) {
        return emailInfraErr(EMAIL_INFRA_ERROR_CODES.MAILGUN_CLIENT_NOT_INITIALIZED, undefined, undefined, e);
    }

    try {
        const baseUrl = config.isDevEnvironment ? `http://localhost:${config.port}` : config.externalRootUrl;
        const confirmUrl = `${baseUrl}/confirma-email?token=${params.confirmToken}`;
        const safeUserName = escapeHelper.html(params.userName);
        const safeConfirmUrl = escapeHelper.htmlAttribute(confirmUrl);

        const response = await client.sendEmail({
            from: config.defaultEmailFrom || `No Reply <noreply@${config.mailgunDomain}>`,
            to: params.to,
            subject: "Confirmă adresa de email",
            html: `
                <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
                    <h2>Bun venit${safeUserName ? `, ${safeUserName}` : ""}!</h2>
                    <p>Apasă butonul de mai jos pentru a confirma adresa de email.</p>
                    <a href="${safeConfirmUrl}"
                    style="display: inline-block; padding: 12px 24px;
                            background-color: #0d6efd; color: white;
                            text-decoration: none; border-radius: 4px;">
                        Confirmă Email
                    </a>
                    <p style="color: #6c757d; font-size: 12px; margin-top: 24px;">
                        Dacă nu ai creat un cont, poți ignora acest email.
                    </p>
                </div>
            `,
        });

        if (response.status !== 200) {
            return emailInfraErr(EMAIL_INFRA_ERROR_CODES.MAILGUN_API_ERROR, undefined, undefined, response);
        }

        return ok({ messageId: response.id });
    } catch (e) {
        return emailInfraErr(EMAIL_INFRA_ERROR_CODES.EMAIL_SEND_FAILED, "Nu s-a putut trimite email-ul de confirmare", undefined, e);
    }
};

const sendEmailForResetPassword = async (params: SendEmailForPasswordResetParams): Promise<Result<{ messageId: string }, AppError>> => {
    let client: ReturnType<typeof getMailgunClient>;
    try {
        client = getMailgunClient();
    } catch (e) {
        return emailInfraErr(EMAIL_INFRA_ERROR_CODES.MAILGUN_CLIENT_NOT_INITIALIZED, undefined, undefined, e);
    }

    try {
        // const resetUrl = `${params.baseUrl}/reset-password?token=${params.resetToken}`;
        const resetUrl = `${config.externalRootUrl}/reset-password?token=${params.resetToken}`;
        const safeUserName = escapeHelper.html(params.userName);
        const safeResetUrl = escapeHelper.htmlAttribute(resetUrl);

        const response = await client.sendEmail({
            from: config.defaultEmailFrom || `No Reply <noreply@${config.mailgunDomain}>`,
            to: params.to,
            subject: "Confirmă faptul că ai cerut resetarea parolei",
            html: `
                <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
                    <h2>Bun venit${safeUserName ? `, ${safeUserName}` : ""}!</h2>
                    <p>Apasă butonul de mai jos pentru a confirma faptul că ai cerut resetarea parolei.</p>
                    <a href="${safeResetUrl}"
                    style="display: inline-block; padding: 12px 24px;
                            background-color: #0d6efd; color: white;
                            text-decoration: none; border-radius: 4px;">
                        Confirmă resetarea parolei
                    </a>
                    <p style="color: #6c757d; font-size: 12px; margin-top: 24px;">
                        Dacă nu ai cerut resetarea parolei, poți ignora acest email.
                    </p>
                </div>
            `,
        });

        if (response.status !== 200) {
            return emailInfraErr(EMAIL_INFRA_ERROR_CODES.MAILGUN_API_ERROR, undefined, undefined, response);
        }

        return ok({ messageId: response.id });
    } catch (e) {
        return emailInfraErr(EMAIL_INFRA_ERROR_CODES.EMAIL_SEND_FAILED, "Nu s-a putut trimite email-ul de resetare a parolei", undefined, e);
    }
};

export const emailService = {
    sendConfirmationEmail,
    sendEmailForResetPassword,
};
