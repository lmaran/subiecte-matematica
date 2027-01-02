// From Libraries
import { Router } from "express";

// From Web
import { rateLimit } from "#web/middlewares/rate-limit.middleware.js";

import { signupController } from "#web/features/auth/signup/signup.controller.js";
import { confirmEmailController } from "#web/features/auth/confirm-email.controller.js";
// import { changePasswordController } from "#web/features/auth/change-password/change-password.controller.js";

import { loginController } from "#web/features/auth/login/login.controller.js";
import { logoutController } from "#web/features/auth/logout.controller.js";

// import { forgotPasswordController } from "#web/features/auth/forgot-password/forgot-password.controller.js";
// import { resetPasswordController } from "#web/features/auth/reset-password/reset-password.controller.js";

export const authRoutes = Router();

// Signup
authRoutes.get("/inregistrare", signupController.signupGet);
authRoutes.post("/inregistrare", rateLimit(10, 15 * 60 * 1000), signupController.signupPost);
authRoutes.get("/inregistrare/email-trimis", signupController.emailSentGet);

// Confirm Email
authRoutes.get("/confirma-email", rateLimit(10, 15 * 60 * 1000), confirmEmailController.confirmEmailGet);

// Login
authRoutes.get("/autentificare", loginController.loginGet);
authRoutes.post("/autentificare", rateLimit(10, 15 * 60 * 1000), loginController.loginPost);

// Logout
authRoutes.post("/deconectare", rateLimit(10, 15 * 60 * 1000), logoutController.logout);
authRoutes.post("/deconectare-toate", rateLimit(10, 15 * 60 * 1000), logoutController.logoutAll);

// // Change Password
// authRoutes.get("/schimba-parola", changePasswordController.changePasswordGet);
// authRoutes.post("/schimba-parola", changePasswordController.changePasswordPost);

// // Forgot Password
// authRoutes.get("/am-uitat-parola", forgotPasswordController.forgotPasswordGet);
// authRoutes.post("/am-uitat-parola", rateLimit(10, 15 * 60 * 1000), forgotPasswordController.forgotPasswordPost);
// authRoutes.get("/am-uitat-parola/email-trimis", forgotPasswordController.forgotPasswordEmailSent);

// // Reset Password
// authRoutes.get("/reseteaza-parola", resetPasswordController.resetPasswordGet);
// authRoutes.post("/reseteaza-parola", rateLimit(10, 15 * 60 * 1000), resetPasswordController.resetPasswordPost);
