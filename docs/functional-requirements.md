# Functional Requirements

## Overview

This document describes the functional requirements for the TODO application built in this repository.

## Task Requirements

### 1. Create Tasks
- The user shall be able to add a new task by providing a task name/description.
- A task name is required and cannot be empty.

### 2. View Tasks
- The user shall be able to view a list of all tasks.
- Tasks shall be displayed ordered by due date, from earliest due date to latest.
- Tasks without a due date shall be displayed after all tasks that have a due date.

### 3. Edit Tasks
- The user shall be able to edit an existing task, including its name and due date.
- Edits shall be validated the same way as task creation (e.g., task name cannot be empty).

### 4. Due Dates
- The user shall be able to set a due date on a task when creating or editing it.
- Setting a due date is optional; tasks may exist without one.
- The user shall be able to remove a due date from a task.

### 5. Delete Tasks
- The user shall be able to delete a task.

## Non-Functional Considerations

- The task list ordering (earliest due date to latest) must be maintained automatically whenever tasks are created, edited, or their due dates change.
