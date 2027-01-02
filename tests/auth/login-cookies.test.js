import assert from "node:assert/strict";
import { once } from "node:events";
import { mock, test } from "node:test";

test("login reads the existing device_id cookie", async () => {
    process.env.NODE_ENV = "development";

    let receivedDeviceId;
    mock.module("#application/auth/login/login.use-case.js", {
        exports: {
            loginUseCase: async ({ deviceId }) => {
                receivedDeviceId = deviceId;
                return { success: true, data: { accessToken: "access", refreshToken: "refresh" } };
            },
        },
    });

    const { default: app } = await import("#src/app.js");
    const server = app.listen(0, "127.0.0.1");
    await once(server, "listening");

    try {
        const response = await fetch(`http://127.0.0.1:${server.address().port}/autentificare`, {
            method: "POST",
            headers: { cookie: "device_id=existing-device" },
            body: new URLSearchParams({ email: "user@example.test", password: "test-password" }),
            redirect: "manual",
        });

        assert.equal(response.status, 303);
        assert.equal(receivedDeviceId, "existing-device");
        assert.ok(!response.headers.getSetCookie().some((cookie) => cookie.startsWith("device_id=")));
    } finally {
        await new Promise((resolve, reject) => server.close((error) => (error ? reject(error) : resolve())));
    }
});
