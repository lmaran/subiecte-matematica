# Shared Web Helpers

Keep reusable Web helpers here when they are shared across capabilities. Place feature-specific helpers in the nearest relevant feature or `shared/` folder.

Exemple:

shared/helpers/
├── normalize-string.helper.ts
├── slugify.helper.ts
├── format-date.helper.ts
├── parse-number.helper.ts
└── truncate-text.helper.ts

## Escape vs Sanitize

- **Escape** transforms special characters into HTML entities so they are not interpreted as markup.
- **Sanitize** filters or removes unsafe content when HTML is allowed. Escaping and sanitizing serve different purposes and are not interchangeable.
