// From Libraries
import { Router } from "express";

// From Web
// import { authRoutes } from "#web/routes/auth.route.js";
// import { userProfileRoutes } from "#web/routes/user-profile.route.js";
// import { organizationRoutes, organizationFallbackRoutes } from "#web/routes/organization.route.js";
// import { userRoutes } from "#web/routes/user.route.js";
// import { teamRoutes } from "#web/routes/team.route.js";
// import { roleAssignmentRoutes } from "#web/routes/role-assignment.route.js";
// import { courseRoutes } from "#web/routes/course.route.js";
// import { categoryRoutes } from "#web/routes/category.route.js";
// import { chapterRoutes } from "#web/routes/chapter.route.js";
// import { lessonRoutes } from "#web/routes/lesson.route.js";
// import { exerciseRoutes } from "#web/routes/exercise.route.js";
// import { sheetRoutes } from "#web/routes/sheet.route.js";
// import { fileRoutes } from "#web/routes/file.route.js";
// import { homeCreateOrganizationController } from "#web/controllers/home/home-create-organization.controller.js";
// import { homePageController } from "#web/controllers/home/home-page.controller.js";
// import { releaseInfoController } from "#web/controllers/release-info.controller.js";
// import { requireAuth } from "#web/middlewares/require-auth.middleware.js";
// import { markdownRoutes } from "#web/routes/markdown.route.js";

const router = Router();

// // Home
// router.get("/", homePageController.getHomePage);
// router.post("/", requireAuth(), homeCreateOrganizationController.createOrganizationPost);

// // Release Info
// router.get("/release-info", releaseInfoController.getReleaseInfoPage);

// Health Check
router.get("/health", (_req, res) => {
    res.status(200).json({
        status: "ok",
    });
});

// Deployment Check
router.get("/check", (_req, res) => {
    res.send("subiecte-matematica-blue-production");
});

router.get("/", (req, res) => {
    res.send("Hello world3!");
});

// // Mount Routes
// router.use(userProfileRoutes);
// router.use(markdownRoutes);
// router.use(organizationRoutes);
// router.use(userRoutes);
// router.use(teamRoutes);
// router.use(roleAssignmentRoutes);
// router.use(courseRoutes);
// router.use(exerciseRoutes);
// router.use(authRoutes);
// router.use(categoryRoutes);
// router.use(chapterRoutes);
// router.use(lessonRoutes);
// router.use(sheetRoutes);
// router.use(fileRoutes);
// router.use(organizationFallbackRoutes);

export default router;
