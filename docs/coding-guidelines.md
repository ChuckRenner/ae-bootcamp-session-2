# Coding Guidelines

## Overview

This document describes general formatting rules, import organization, linting, and best practices for the codebase.

## Formatting

- Use 2 spaces for indentation; do not use tabs.
- Use single quotes for strings in JavaScript, consistent with the existing codebase.
- Always terminate statements with semicolons.
- Keep line length reasonable (prefer under 100 characters) to keep diffs and reviews easy to read.
- Use trailing commas in multi-line object/array literals where supported.
- Remove trailing whitespace and ensure files end with a single newline.

## Import Organization

- Group imports in the following order, separated by a blank line:
  1. External/third-party packages (e.g., `express`, `react`)
  2. Internal modules (relative imports, e.g., `./app`, `../utils`)
- Avoid unused imports; remove them before committing.
- Prefer named imports over wildcard imports for clarity.
- Use relative paths for local modules within a package.

## Linting

- ESLint is used to enforce code quality and catch common issues.
- The frontend uses the `react-app` and `react-app/jest` ESLint configs (see `packages/frontend/package.json`).
- Run `eslint` on changed files before committing, and fix all reported errors and warnings.
- Do not disable lint rules inline unless there is no reasonable alternative; if disabled, include a short comment explaining why.

## Best Practices

- **DRY (Don't Repeat Yourself)**: Extract repeated logic into shared functions, components, or modules rather than duplicating code.
- **Single Responsibility**: Keep functions and components focused on a single task; split large functions into smaller, well-named ones.
- **Meaningful Names**: Use descriptive variable, function, and component names that convey intent.
- **Avoid Magic Numbers/Strings**: Use named constants instead of unexplained literal values.
- **Error Handling**: Handle errors explicitly (e.g., try/catch around I/O and API calls) and avoid silently swallowing errors.
- **Small, Focused Changes**: Keep pull requests and commits focused on a single concern to simplify review.
- **Consistency**: Follow existing patterns and conventions already established in the codebase before introducing new ones.
