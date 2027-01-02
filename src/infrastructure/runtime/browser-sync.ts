// See also https://github.com/Azure-Samples/ms-identity-ciam-javascript-tutorial/blob/main/1-Authentication/5-sign-in-express/App/server.js
// https://stackoverflow.com/questions/17696801/express-js-app-listen-vs-server-listen
// https://github.com/voorhoede/front-end-tooling-recipes/blob/master/express-with-nodemon-browsersync/index.js
// https://ponyfoo.com/articles/a-browsersync-primer#inside-a-node-application

// import browserSync from "browser-sync";
// From Libraries
import browserSyncLib from "browser-sync";

export const createBrowserSync = (port: number) => {
    const bs = browserSyncLib.create();

    const start = () => {
        // Nu funcționează pentru ts (tsx nu produce fișiere → BrowserSync nu are ce urmări)
        // Il păstrez doar pentru hbs
        bs.init({
            files: ["./src/**/*.hbs", "./src/**/*.ts", "./src/**/public/**/*"],
            proxy: "localhost:" + port,
            port: port, // ca să fie același cu cel al serverului Express (+1), altfel va trebui să accesez aplicația prin portul browserSync (default 3000)
            ui: false,
            open: false,
            ghostMode: false, // prevent Clicks, Scrolls & Form inputs on any device to be mirrored to all others. (otherwise strange behavior in edit catalog and multiple open tabs)
            online: true, // to have also an external url as 192.168.1.17:1421 for testing on mobile
            reloadDelay: 200, // mic delay după restart server pentru a preveni reload înainte ca serverul să fie gata (în special când se schimbă ceva în codul de start, ex: server.ts)
        });
    };

    const reload = () => bs.reload();

    return {
        start,
        reload,
    };
};
