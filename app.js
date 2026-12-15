const todoForm = document.querySelector("#todoForm");
const todoInput = document.querySelector("#todoInput");
const todoList = document.querySelector("#todoList");
const todoTemplate = document.querySelector("#todoTemplate");
const taskCount = document.querySelector("#taskCount");
const clearCompletedButton = document.querySelector("#clearCompleted");
const filterButtons = document.querySelectorAll(".filter");

const STORAGE_KEY = "todo-list-tasks";
let tasks = loadTasks();
let activeFilter = "all";

function loadTasks() {
  try {
    const savedTasks = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(savedTasks) ? savedTasks : [];
  } catch {
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function getVisibleTasks() {
  if (activeFilter === "active") {
    return tasks.filter((task) => !task.completed);
  }
  if (activeFilter === "completed") {
    return tasks.filter((task) => task.completed);
  }
  return tasks;
}

function render(newTaskId = null, changedTaskId = null) {
  todoList.replaceChildren();

  getVisibleTasks().forEach((task) => {
    const item = todoTemplate.content.firstElementChild.cloneNode(true);
    const checkbox = item.querySelector(".todo-checkbox");
    const text = item.querySelector(".todo-text");
    const deleteButton = item.querySelector(".delete-task");

    item.dataset.id = task.id;
    item.classList.toggle("completed", task.completed);
    if (task.id === newTaskId) item.classList.add("todo-item-enter");
    if (task.id === changedTaskId) item.classList.add("todo-item-complete");
    checkbox.checked = task.completed;
    text.textContent = task.text;
    deleteButton.setAttribute("aria-label", `Delete ${task.text}`);

    checkbox.addEventListener("change", () => toggleTask(task.id));
    deleteButton.addEventListener("click", () => deleteTask(task.id));
    todoList.append(item);
  });

  const remaining = tasks.filter((task) => !task.completed).length;
  taskCount.textContent = `${remaining} ${remaining === 1 ? "task" : "tasks"} left`;
  clearCompletedButton.hidden = !tasks.some((task) => task.completed);
}

function addTask(text) {
  const id = crypto.randomUUID();
  tasks.unshift({
    id,
    text,
    completed: false,
  });
  saveTasks();
  render(id);
}

function toggleTask(id) {
  const task = tasks.find((candidate) => candidate.id === id);
  if (!task) return;

  task.completed = !task.completed;
  saveTasks();
  render(null, id);
}

function deleteTask(id) {
  const item = todoList.querySelector(`[data-id="${CSS.escape(id)}"]`);
  if (item) item.classList.add("deleting");

  window.setTimeout(() => {
    tasks = tasks.filter((task) => task.id !== id);
    saveTasks();
    render();
  }, 260);
}

todoForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = todoInput.value.trim();
  if (!text) return;

  addTask(text);
  todoInput.value = "";
  todoInput.focus();
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    filterButtons.forEach((candidate) => {
      candidate.classList.toggle("active", candidate === button);
    });
    render();
  });
});

clearCompletedButton.addEventListener("click", () => {
  const completedItems = [...todoList.querySelectorAll(".todo-item.completed")];
  completedItems.forEach((item) => item.classList.add("deleting"));

  window.setTimeout(() => {
    tasks = tasks.filter((task) => !task.completed);
    saveTasks();
    render();
  }, 260);
});

render();
