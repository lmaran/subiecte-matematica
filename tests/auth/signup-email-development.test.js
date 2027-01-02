import assert from "node:assert/strict";
import { mock, test } from "node:test";

test("signup confirmation links use the local application port in development", async () => {
    process.env.NODE_ENV = "development";
    process.env.PORT = "4312";
    process.env.EXTERNAL_ROOT_URL = "https://app.example.test";

    let message;
    mock.module("#infrastructure/integrations/email/mailgun/mailgun.client.js", {
        exports: {
            getMailgunClient: () => ({
                sendEmail: async (params) => {
                    message = params;
                    return { status: 200, id: "message-id" };
                },
            }),
        },
    });

    const { emailService } = await import("#infrastructure/integrations/email/mailgun/email.service.js");
    const result = await emailService.sendConfirmationEmail({
        to: "user@example.test",
        confirmToken: "test-token",
        userName: "Test User",
    });

    assert.equal(result.success, true);
    assert.match(message.html, /http:\/\/localhost:4312\/confirma-email\?token=test-token/);
    assert.doesNotMatch(message.html, /https:\/\/app\.example\.test/);
});
