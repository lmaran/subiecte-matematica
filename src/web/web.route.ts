// From Libraries
import { Router } from "express";

// From Web
import { homeController } from "#web/features/home/home.controller.js";
import { authRoutes } from "#web/features/auth/auth.route.js";
// import { userProfileRoutes } from "#web/features/organization/member-profiles/user-profile.route.js";
// import { organizationRoutes, organizationFallbackRoutes } from "#web/features/organization/organization/organization.route.js";
// import { userRoutes } from "#web/features/organization/memberships/user.route.js";
// import { teamRoutes } from "#web/features/organization/team/team.route.js";
// import { roleAssignmentRoutes } from "#web/features/organization/role/role-assignment.route.js";
// import { courseRoutes } from "#web/features/learning/course/course.route.js";
// import { categoryRoutes } from "#web/features/learning/category/category.route.js";
// import { chapterRoutes } from "#web/features/learning/chapter/chapter.route.js";
// import { lessonRoutes } from "#web/features/learning/lesson/lesson.route.js";
// import { exerciseRoutes } from "#web/features/learning/exercise/exercise.route.js";
// import { sheetRoutes } from "#web/features/learning/sheet/sheet.route.js";
// import { fileRoutes } from "#web/features/file/file.route.js";
// import { homeCreateOrganizationController } from "#web/features/home/home-create-organization.controller.js";
// import { releaseInfoController } from "#web/features/release-info/release-info.controller.js";
// import { requireAuth } from "#web/middlewares/require-auth.middleware.js";
// import { markdownRoutes } from "#web/features/markdown/markdown.route.js";

const router = Router();

// Home
router.get("/", homeController.getHomePage);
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

// Mount Routes
router.use(authRoutes);
// router.use(userProfileRoutes);
// router.use(markdownRoutes);
// router.use(organizationRoutes);
// router.use(userRoutes);
// router.use(teamRoutes);
// router.use(roleAssignmentRoutes);
// router.use(courseRoutes);
// router.use(exerciseRoutes);
// router.use(categoryRoutes);
// router.use(chapterRoutes);
// router.use(lessonRoutes);
// router.use(sheetRoutes);
// router.use(fileRoutes);
// router.use(organizationFallbackRoutes);

export default router;
