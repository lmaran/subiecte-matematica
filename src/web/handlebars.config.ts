// From Libraries
import type { Express } from "express";
import { engine } from "express-handlebars";
import path from "node:path";

// From Web
import handlebarHelpers from "#web/shared/helpers/handlebar.helper.js";
// import { exerciseRenderingHelper } from "#web/features/learning/exercise/shared/exercise-rendering.shared.js";
// import { answerOptionLabel } from "#web/shared/helpers/answer-option-label.helper.js";

// From Infrastructure
// import { markdownRender } from "#infrastructure/markdown/markdown-it/markdown.service.js";

const __dirname = import.meta.dirname;
const viewsPath = path.join(__dirname, "views");

export const configureHandlebars = (app: Express): void => {
    app.engine(
        ".hbs",
        engine({
            extname: ".hbs",
            helpers: {
                ...handlebarHelpers,
                // answerOptionLabel,
                // markdown: markdownRender,
                // exerciseStatement: exerciseRenderingHelper.renderExerciseStatement,
            },
            layoutsDir: path.join(viewsPath, "layouts"),
            partialsDir: path.join(viewsPath, "partials"),
            // Preserve content whitespace by placing partial calls at the start of template lines.
        }),
    );
    app.set("view engine", "hbs");
    app.set("views", [viewsPath, path.join(__dirname, "features")]);
};
