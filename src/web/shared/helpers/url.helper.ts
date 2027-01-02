export const buildPath = (...segments: Array<string | undefined>): string => {
    const normalizedSegments = segments
        .map((segment) => (segment === undefined ? "" : segment.trim().replace(/^\/+|\/+$/g, "")))
        .filter((segment) => segment.length > 0);

    return `/${normalizedSegments.join("/")}`;
};

// //const url = require("url");
// //const _ = require("lodash");

// // exports.buildUrl = (redirectUri, options, hash) => {
// //     const newUrlObj = url.parse(redirectUri, true) || {}; // convert url -> object
// //     delete newUrlObj.search;
// //     if (!newUrlObj.query) {
// //         newUrlObj.query = {};
// //     }
// //     // add each option to the query
// //     _.each(options, (value, key) => {
// //         const q = newUrlObj.query;
// //         if (q) {
// //             q[key] = value;
// //         }
// //     });
// //     if (hash) {
// //         newUrlObj.hash = hash;
// //     }

// //     return url.format(newUrlObj);
// // };

// // exports.getTenantCode = (subdomains) => {
// //     // example for "http://cantinas.dev.identity.appstudio.ro/":
// //     // input = ["identity", "dev", "cantinas"] // an array of all subdomains in reverse order
// //     // output = "cantinas"
// //     let tenantCode;
// //     if (subdomains && subdomains.length > 0) {
// //         tenantCode = _.last(subdomains);
// //         if (urlHelper.isReservedSubdomain(tenantCode)) {
// //             tenantCode = undefined;
// //         }
// //     }
// //     return tenantCode;
// // };

// export const isReservedSubdomain = (subdomain) => {
//     const isReserved1 = ["stg", "temp", "temp-stg", "blue", "blue-stg", "green", "green-stg", "dev"].includes(subdomain);
//     const isReserved2 = stringHelper.endsWithValueFromList(subdomain, ["-blue", "-green", "-blue-stg", "-green-stg"]);
//     return isReserved1 || isReserved2;
// };

// export const getCurrentEncodedUri = (req) => {
//     // "EncodeURIComponent is designed to encode everything, where encodeURI ignores protocol prefix ('http://') and domain name"
//     // https://love2dev.com/blog/whats-the-difference-between-encodeuri-and-encodeuricomponent/
//     // ex:
//     // url ->  "https://a.ro/path/to/page?name=dan popa"
//     // encodeURI(url) -> https://a.ro/path/to/page?name=dan%2520popa (ignore)
//     // encodeURIComponent(url) -> https%3A%2F%2Fa.ro%2Fpath%2Fto%2Fpage%3Fname%3Ddan%20popa

//     // const currentUri = req.protocol + "://" + req.get("host") + req.originalUrl; // e.g: https://a.ro/path/to/page?name=dan popa)
//     // return encodeURIComponent(currentUri); // e.g: https%3A%2F%2Fa.ro%2Fpath%2Fto%2Fpage%3Fname%3Ddan%20popa

//     const currentUri = req.originalUrl; // e.g: /path/to/page?name=dan popa)
//     // console.log("uri: " + req.originalUrl);
//     return encodeURIComponent(currentUri); // e.g: %2Fpath%2Fto%2Fpage%3Fname%3Ddan%20popa
// };

// /*
// http/domain.ro -> true
// http/domain.ro/ -> true
// http/domain.ro/aaa -> false
// http/domain.ro?aaa=1 -> false
// */
// export const isRootPath = (req) => {
//     return req.originalUrl === "" || req.originalUrl === "/";
// };

// /*
// 192.168.1.1 -> true
// 127.0.0.1 -> true
// localhost -> false
// docupedia.ro -> false
// */
// export const isIPAddress = (hostname) => {
//     const parts = hostname.split(".");

//     // IP-ul trebuie să aibă exact 4 părți
//     if (parts.length !== 4) return false;

//     // Fiecare parte trebuie să fie un număr între 0-255
//     return parts.every((part) => {
//         // Verifică dacă este număr
//         if (isNaN(part) || part === "") return false;

//         const num = parseInt(part, 10);

//         // Verifică dacă este în range-ul valid (0-255) și nu are leading zeros (ex: "01" nu e valid)
//         return num >= 0 && num <= 255 && part === num.toString();
//     });
// };

// /*
// lmaran.localhost -> lmaran
// lmaran.localhost:1421 -> lmaran
// lmaran.docupedia.ro -> lmaran
// 127.0.0.1:1421 -> null
// 192.168.1.1 -> null
// */
// export const getSubdomainFromHost = (host) => {
//     if (!host || typeof host !== "string") return null;

//     let hostName = host.split(":")[0];
//     if (!hostName) return null;

//     hostName = hostName.trim().toLowerCase(); // elimină portul

//     if (!hostName) return null;

//     const parts = hostName.split(".");

//     if (parts.length < 2) return null;

//     // Verifică dacă este IP (fără regex)
//     if (isIPAddress(hostName)) return null;

//     // Localhost
//     if (parts[parts.length - 1] === "localhost") {
//         return parts.length >= 2 ? parts[0] : null;
//     }

//     // Domenii normale
//     if (parts.length >= 3) return parts[0];

//     return null;
// };
