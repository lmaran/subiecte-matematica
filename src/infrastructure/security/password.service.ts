// From Libraries
import bcrypt from "bcrypt";

const saltRounds = 12;

const hashPassword = async (password: string): Promise<string> => {
    return bcrypt.hash(password, saltRounds);
};

const comparePassword = async (password: string, hash: string): Promise<boolean> => {
    return bcrypt.compare(password, hash);
};

export const passwordService = {
    hashPassword,
    comparePassword,
};
