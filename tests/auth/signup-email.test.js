import assert from "node:assert/strict";
import { mock, test } from "node:test";

test("startup initializes the Mailgun client used for signup confirmation", async () => {
    process.env.NODE_ENV = "production";
    process.env.MAILGUN_KEY = "test-key";
    process.env.MAILGUN_DOMAIN = "mail.example.test";
    process.env.EXTERNAL_ROOT_URL = "https://app.example.test";
    delete process.env.DEFAULT_EMAIL_FROM;

    const sentMessages = [];
    mock.module("mailgun.js", {
        exports: {
            default: class {
                client() {
                    return {
                        messages: {
                            create: async (domain, message) => {
                                sentMessages.push({ domain, message });
                                return { status: 200, id: "message-id" };
                            },
                        },
                    };
                }
            },
        },
    });
    mock.module("#src/app.js", {
        exports: {
            default: {
                listen: (_port, callback) => {
                    queueMicrotask(callback);
                    return { once: () => {} };
                },
            },
        },
    });
    mock.module("#infrastructure/database/postgres/postgres.client.js", {
        exports: { connectToPostgres: async () => {} },
    });
    mock.module("#infrastructure/database/postgres/temporary-form-state-cleanup.js", {
        exports: { startTemporaryFormStateCleanup: async () => {} },
    });
    mock.module("#src/setup-graceful-shutdown.js", {
        exports: { setupGracefulShutdown: () => {} },
    });

    await import("#src/server.js");
    const { emailService } = await import("#infrastructure/integrations/email/mailgun/email.service.js");
    const result = await emailService.sendConfirmationEmail({
        to: "user@example.test",
        confirmToken: "test-token",
        userName: "Test User",
    });

    assert.deepEqual(result, { success: true, data: { messageId: "message-id" } });
    assert.equal(sentMessages.length, 1);
    assert.equal(sentMessages[0].domain, "mail.example.test");
    assert.equal(sentMessages[0].message.to, "user@example.test");
    assert.match(sentMessages[0].message.html, /https:\/\/app\.example\.test\/confirma-email\?token=test-token/);
});
