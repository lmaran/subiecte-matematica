// From Libraries
import FormData from "form-data";
import Mailgun from "mailgun.js";

// From Infrastructure
import config from "#infrastructure/runtime/config.js";

type SendEmailParams = {
    from?: string;
    to: string | string[]; // Suport pentru mai mulți destinatari
    subject: string;
    html?: string;
    text?: string;
    attachments?: any[];
};

type MailgunClientInterface = {
    sendEmail: (params: SendEmailParams) => Promise<any>;
};

let mailgunClient: MailgunClientInterface | null = null;

export const initMailgunClient = (): void => {
    if (mailgunClient) return; // deja inițializat

    if (!config.mailgunKey || !config.mailgunDomain) {
        throw new Error("Lipsește configurația Mailgun (cheie sau domeniu)");
    }

    const mailgun = new Mailgun(FormData);

    const client = mailgun.client({
        username: "api",
        key: config.mailgunKey,
        url: "https://api.eu.mailgun.net",
    });

    const domain = config.mailgunDomain as string;

    mailgunClient = {
        sendEmail: async (params: SendEmailParams) => {
            if (!params.text && !params.html) {
                throw new Error("Emailul trebuie să aibă cel puțin text sau HTML");
            }

            const emailData = {
                from: params.from || config.defaultEmailFrom,
                to: params.to,
                subject: params.subject,
                ...(params.text && { text: params.text }), // adaugă cheia DOAR dacă există text
                ...(params.html && { html: params.html }),
                ...(params.attachments && { attachments: params.attachments }),
            } as any;

            return client.messages.create(config.mailgunDomain!, emailData);
        },
    };
};

export const getMailgunClient = (): MailgunClientInterface => {
    if (!mailgunClient) {
        throw new Error("Clientul de Mailgun nu a fost inițializat");
    }

    return mailgunClient;
};
