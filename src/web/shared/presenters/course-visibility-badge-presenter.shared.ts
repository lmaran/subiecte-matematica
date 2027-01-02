export const getCourseVisibilityBadge = (visibility?: string): { label: string; badgeClass: string } => {
    switch (visibility) {
        case "public":
            return { label: "Public", badgeClass: "bg-success-subtle fw-normal text-dark border border-success-subtle" };
        case "internal":
            return { label: "Intern", badgeClass: "bg-warning-subtle fw-normal text-dark border border-warning" };
        default:
            return { label: "Privat", badgeClass: "bg-light fw-normal text-dark border border-secondary-subtle" };
    }
};
