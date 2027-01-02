import assert from "node:assert/strict";
import { once } from "node:events";
import http from "node:http";
import test from "node:test";
import browserSync from "browser-sync";

test("BrowserSync proxies requests and injects its reload client without DEP0060", async (t) => {
    const warnings = [];
    const onWarning = (warning) => warnings.push(warning);
    process.on("warning", onWarning);
    t.after(() => process.off("warning", onWarning));

    const upstream = http.createServer((req, res) => {
        res.writeHead(200, {
            "content-type": "text/html",
            "set-cookie": "session=test; Domain=example.com; HttpOnly",
        });
        res.end("<html><body>Proxy works</body></html>");
    });
    upstream.listen(0, "127.0.0.1");
    await once(upstream, "listening");
    t.after(() => new Promise((resolve, reject) => upstream.close((error) => (error ? reject(error) : resolve()))));

    const bs = browserSync.create();
    t.after(() => bs.exit());
    await new Promise((resolve, reject) => {
        bs.init(
            {
                proxy: `http://127.0.0.1:${upstream.address().port}`,
                port: upstream.address().port,
                ui: false,
                open: false,
                online: false,
                logLevel: "silent",
                files: false,
            },
            (error) => (error ? reject(error) : resolve()),
        );
    });

    const response = await fetch(`http://127.0.0.1:${bs.getOption("port")}/`, {
        headers: { accept: "text/html", connection: "close" },
    });
    const body = await response.text();
    assert.equal(response.status, 200);
    assert.match(body, /Proxy works/);
    assert.match(body, /browser-sync-client\.js/);
    assert.equal(response.headers.get("set-cookie"), "session=test; HttpOnly");
    await new Promise((resolve) => setImmediate(resolve));
    assert.equal(
        warnings.some((warning) => warning.code === "DEP0060"),
        false,
    );
});
