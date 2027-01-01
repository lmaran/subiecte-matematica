// Module augmentation
// Adaugă tipuri personalizate pentru Express, cum ar fi adăugarea unui câmp `user` la obiectul `Request`.
type RequestUser = {
    id: string;
    identityId?: string;
    firstName: string;
    lastName: string;
};

// declare global {
//     namespace Express {
//         interface Request {
//             // user?: {
//             //     id: string;
//             //     email: string;
//             //     role: string;
//             // };
//             user?: any;
//         }
//     }
// }

export type RequestContext = {
    user?: RequestUser;

    organization?: {
        id: string;
        slug: string;
        name: string;
    };
};

declare global {
    namespace Express {
        interface Request {
            context: RequestContext;
        }
    }
}

// declare module "express-serve-static-core" {
//     interface Request {
//         // user?: User;
//         user?: any;
//     }
// }

export {};
