# UI Guidelines

## Overview

This document describes the UI/UX guidelines for the TODO application frontend.

## Component Library

- The application shall use Material Design components (e.g., [Material UI / MUI](https://mui.com)) for all UI elements (buttons, inputs, dialogs, checkboxes, date pickers, etc.).
- Custom components should only be built when an equivalent Material component does not exist.
- Use Material icons for iconography throughout the app.

## Color Palette

- The color palette shall be bright and high contrast to maximize accessibility.
- Text and interactive elements must meet WCAG 2.1 AA contrast ratio requirements at minimum (4.5:1 for normal text, 3:1 for large text and UI components).
- Avoid low-contrast combinations (e.g., light gray text on white backgrounds).
- Use color plus a secondary indicator (icon, label, or pattern) to convey status (e.g., overdue, completed) — never rely on color alone.

## Accessibility

- All interactive elements must be keyboard-navigable and have visible focus states.
- Form inputs (including due date fields) must have associated labels.
- Buttons and icon-only controls must include accessible names (e.g., `aria-label`).
