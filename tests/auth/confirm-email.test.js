import assert from "node:assert/strict";
import { once } from "node:events";
import { mock, test } from "node:test";

test("the mounted confirmation route renders a success page after activation", async () => {
    let receivedToken;
    mock.module("#application/auth/confirm-email/confirm-email.use-case.js", {
        exports: {
            confirmEmailUseCase: async ({ token }) => {
                receivedToken = token;
                return { success: true, data: "user@example.test" };
            },
        },
    });

    const { default: app } = await import("#src/app.js");
    const server = app.listen(0, "127.0.0.1");
    await once(server, "listening");

    try {
        const address = server.address();
        const response = await fetch(`http://127.0.0.1:${address.port}/confirma-email?token=test-token`, { redirect: "manual" });

        assert.equal(response.status, 200);
        assert.match(await response.text(), /Adresa de email a fost confirmată, iar contul a fost activat\./);
        assert.equal(receivedToken, "test-token");
    } finally {
        await new Promise((resolve, reject) => server.close((error) => (error ? reject(error) : resolve())));
    }
});
