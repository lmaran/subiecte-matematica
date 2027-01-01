// From Libraries
import type { HelperOptions } from "handlebars";

const helpers = {
    // section: function (name, options) {
    //     if (!this._sections) {
    //         this._sections = {};
    //     }
    //     this._sections[name] = options.fn(this);
    //     return null;
    // },

    // Folosim funcție clasică (nu arrow function) pentru a păstra contextul 'this'
    section: function (this: any, name: string, options: HelperOptions) {
        if (!this._sections) {
            this._sections = {};
        }

        this._sections[name] = options.fn(this);
        return null;
    },
    toJSON: (object: any): string => {
        return JSON.stringify(object);
    },
    toJSONPretty: (object: any): string => {
        return JSON.stringify(object, null, 2); // usage: <pre>{{{toJSONPretty myJson}}}</pre>
    },
    eq: (v1: any, v2: any): boolean => {
        return v1 === v2;
    },
    eq2: (v1: any, v2: any): boolean => {
        return v1 == v2;
    },
    ne: (v1: any, v2: any): boolean => {
        return v1 !== v2;
    },
    lt: (v1: any, v2: any): boolean => {
        return v1 < v2;
    },
    gt: (v1: any, v2: any): boolean => {
        return v1 > v2;
    },
    lte: (v1: any, v2: any): boolean => {
        return v1 <= v2;
    },
    gte: (v1: any, v2: any): boolean => {
        return v1 >= v2;
    },
    // and: function () {
    //     return Array.prototype.slice.call(arguments, 0, arguments.length - 1).every(Boolean);
    // },
    and: (...args: any[]): boolean => {
        // Handlebars trimite 'options' ca ultim argument, îl excludem
        return args.slice(0, -1).every(Boolean);
    },
    // or: function () {
    //     return Array.prototype.slice.call(arguments, 0, arguments.length - 1).some(Boolean);
    // },
    or: (...args: any[]): boolean => {
        // Excludem ultimul argument (options)
        return args.slice(0, -1).some(Boolean);
    },
    inc: function (v: string | number): number {
        // https://stackoverflow.com/a/22103990
        // return parseInt(v) + 1;
        return parseInt(v.toString(), 10) + 1;
    },
    // select: function (value, options) {
    //     // https://gist.github.com/LukeChannings/6173ab951d8b1dc4602e
    //     return options
    //         .fn(this)
    //         .split("\n")
    //         .map(function (v) {
    //             const t = `value="${value}"`;
    //             return !RegExp(t).test(v) ? v : v.replace(t, `${t} selected="selected"`);
    //         })
    //         .join("\n");
    // },

    select: function (this: any, value: any, options: HelperOptions): string {
        const content = options.fn(this);
        const t = `value="${value}"`;

        return content
            .split("\n")
            .map((line: string) => {
                return !RegExp(t).test(line) ? line : line.replace(t, `${t} selected="selected"`);
            })
            .join("\n");
    },

    isString: (v: any): v is string => typeof v === "string",
    concat: (...values: unknown[]): string => values.slice(0, -1).map(String).join(""),

    // prettyDetails: (details: unknown): string => {
    //     if (details == null) return "";

    //     if (typeof details === "object") {
    //         return JSON.stringify(details, null, 2);
    //     }

    //     if (typeof details === "string") {
    //         try {
    //             return JSON.stringify(JSON.parse(details), null, 2);
    //         } catch {
    //             return details;
    //         }
    //     }

    //     return String(details);
    // },

    foo: (): string => {
        return "FOO!";
    },
};

export default helpers;
