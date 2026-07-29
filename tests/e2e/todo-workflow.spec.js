const { test, expect } = require('@playwright/test');
const { TodoPage } = require('./pages/TodoPage');

// Generates a unique task name so each test is isolated and can run repeatedly
function uniqueName(label) {
  return `${label} ${Date.now()}-${Math.floor(Math.random() * 100000)}`;
}

test.describe('TODO app workflow', () => {
  let todoPage;

  test.beforeEach(async ({ page }) => {
    todoPage = new TodoPage(page);
    await todoPage.goto();
  });

  test('user can add a task without a due date', async () => {
    const name = uniqueName('No Due Date Task');

    await todoPage.addTask(name);

    const item = todoPage.taskItem(name);
    await expect(item).toContainText('No due date');

    await todoPage.deleteTask(name);
  });

  test('user can add a task with a due date', async () => {
    const name = uniqueName('Due Date Task');

    await todoPage.addTask(name, { dueDate: '12/31/2027' });

    const item = todoPage.taskItem(name);
    await expect(item).toContainText('Due 2027-12-31');

    await todoPage.deleteTask(name);
  });

  test('user can edit a task name', async () => {
    const originalName = uniqueName('Original Task');
    const updatedName = uniqueName('Updated Task');

    await todoPage.addTask(originalName);
    await todoPage.editTask(originalName, { newName: updatedName });

    await expect(todoPage.taskItem(updatedName)).toBeVisible();
    await expect(todoPage.taskItem(originalName)).toHaveCount(0);

    await todoPage.deleteTask(updatedName);
  });

  test('user can edit and clear a task due date', async () => {
    const name = uniqueName('Clear Due Date Task');

    await todoPage.addTask(name, { dueDate: '06/15/2027' });
    await expect(todoPage.taskItem(name)).toContainText('Due 2027-06-15');

    await todoPage.editTask(name, { clearDueDate: true });
    await expect(todoPage.taskItem(name)).toContainText('No due date');

    await todoPage.deleteTask(name);
  });

  test('user can delete a task', async () => {
    const name = uniqueName('Deletable Task');

    await todoPage.addTask(name);
    await expect(todoPage.taskItem(name)).toBeVisible();

    await todoPage.deleteTask(name);
    await expect(todoPage.taskItem(name)).toHaveCount(0);
  });

  test('tasks are ordered by due date, earliest first, with no-due-date tasks last', async () => {
    const laterName = uniqueName('Later Due Task');
    const earlierName = uniqueName('Earlier Due Task');
    const noDueDateName = uniqueName('No Date Task');

    await todoPage.addTask(laterName, { dueDate: '11/01/2027' });
    await todoPage.addTask(earlierName, { dueDate: '01/01/2027' });
    await todoPage.addTask(noDueDateName);

    const listText = (await todoPage.getTaskNames()).join('\n');
    expect(listText.indexOf(earlierName)).toBeLessThan(listText.indexOf(laterName));
    expect(listText.indexOf(laterName)).toBeLessThan(listText.indexOf(noDueDateName));

    await todoPage.deleteTask(laterName);
    await todoPage.deleteTask(earlierName);
    await todoPage.deleteTask(noDueDateName);
  });
});
