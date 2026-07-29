// Page Object Model for the TODO app's single-page task list UI.
class TodoPage {
  constructor(page) {
    this.page = page;
    this.addForm = page.locator('form');
    this.taskNameInput = this.addForm.getByLabel('Task name');
    this.dueDateField = this.addForm.getByRole('group', { name: 'Due date (optional)' });
    this.addButton = page.getByRole('button', { name: 'Add Task' });
    this.list = page.getByRole('list');
    this.dialog = page.getByRole('dialog');
  }

  async goto() {
    await this.page.goto('/');
    await this.page.getByRole('heading', { name: 'To Do App' }).waitFor();
  }

  taskItem(name) {
    return this.list.getByRole('listitem').filter({ hasText: name });
  }

  // Types a date directly into a MUI X sectioned date field (MM/DD/YYYY digits only)
  async fillDate(fieldLocator, mmddyyyy) {
    const digits = mmddyyyy.replace(/\D/g, '');
    await fieldLocator.getByRole('spinbutton').first().click();
    await this.page.keyboard.type(digits);
  }

  async addTask(name, { dueDate } = {}) {
    await this.taskNameInput.fill(name);
    if (dueDate) {
      await this.fillDate(this.dueDateField, dueDate);
    }
    await this.addButton.click();
    await this.taskItem(name).waitFor();
  }

  async openEditDialog(currentName) {
    const item = this.taskItem(currentName);
    await item.getByRole('button', { name: `Edit ${currentName}` }).click();
    await this.dialog.waitFor();
  }

  async editTask(currentName, { newName, dueDate, clearDueDate } = {}) {
    await this.openEditDialog(currentName);

    if (newName) {
      await this.dialog.getByLabel('Task name').fill(newName);
    }

    if (dueDate) {
      await this.fillDate(this.dialog.getByRole('group', { name: 'Due date (optional)' }), dueDate);
    }

    if (clearDueDate) {
      await this.dialog.getByRole('button', { name: /clear/i }).click();
    }

    await this.dialog.getByRole('button', { name: 'Save' }).click();
    await this.dialog.waitFor({ state: 'hidden' });
  }

  async deleteTask(name) {
    const item = this.taskItem(name);
    await item.getByRole('button', { name: `Delete ${name}` }).click();
    await item.waitFor({ state: 'detached' });
  }

  async getTaskNames() {
    return this.list.getByRole('listitem').allTextContents();
  }
}

module.exports = { TodoPage };
