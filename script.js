let tasks = [
  {
    id: "task-123",
    title: "Design Kanban UI",
    status: "todo",
  },
];

const STORAGE_KEY = "kanban_tasks";

function renderBoard() {
  console.log("Render board");
}

const addTaskBtn = document.getElementById("addTaskBtn");
const columns = document.querySelectorAll(".column");

const taskInput = document.getElementById("taskInput");
const createTaskBtn = document.getElementById("createTaskBtn");

createTaskBtn.addEventListener("click", addTask);
taskInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") addTask();
});

function addTask() {
  const title = taskInput.value.trim();
  if (!title) return;

  tasks.push({
    id: Date.now().toString(),
    title,
    status: "todo",
  });

  taskInput.value = "";

  saveTasks();
  renderBoard();
}

function renderBoard() {
  document.querySelectorAll(".task-list").forEach((list) => {
    list.innerHTML = "";
  });

  tasks.forEach((task) => {
    const taskEl = createTaskElement(task);
    document
      .querySelector(`[data-status="${task.status}"] .task-list`)
      .appendChild(taskEl);
  });

  showEmptyStates();
}

function createTaskElement(task) {
  const taskDiv = document.createElement("div");
  taskDiv.className = "task";
  taskDiv.dataset.id = task.id;

  const header = document.createElement("div");
  header.className = "task-header";

  const title = document.createElement("span");
  title.className = "task-title";
  title.textContent = task.title;

  const deleteBtn = document.createElement("button");
  deleteBtn.className = "task-delete";
  deleteBtn.textContent = "Delete";

  deleteBtn.addEventListener("click", () => {
    deleteTask(task.id);
  });

  header.append(title, deleteBtn);
  taskDiv.append(header);

  taskDiv.draggable = true;

  taskDiv.addEventListener("dragstart", () => {
    taskDiv.classList.add("dragging");
  });

  taskDiv.addEventListener("dragend", () => {
    taskDiv.classList.remove("dragging");
  });

  return taskDiv;
}

function deleteTask(id) {
  if (!confirm("Delete this task?")) return;
  tasks = tasks.filter((task) => task.id !== id);
  saveTasks();
  renderBoard();
}

function showEmptyStates() {
  document.querySelectorAll(".column").forEach((column) => {
    const list = column.querySelector(".task-list");
    if (!list.children.length) {
      list.innerHTML = `<div class="empty">No tasks</div>`;
    }
  });
}

document.querySelectorAll(".column").forEach((column) => {
  column.addEventListener("dragover", (e) => {
    e.preventDefault();
    column.classList.add("drag-over");
  });

  column.addEventListener("dragleave", () => {
    column.classList.remove("drag-over");
  });
});

document.querySelectorAll(".column").forEach((column) => {
  column.addEventListener("drop", (e) => {
    e.preventDefault();
    column.classList.remove("drag-over");

    const draggedTask = document.querySelector(".dragging");
    if (!draggedTask) return;

    const taskId = draggedTask.dataset.id;
    const newStatus = column.dataset.status;

    updateTaskStatus(taskId, newStatus);
  });
});

function updateTaskStatus(id, status) {
  const task = tasks.find((t) => t.id === id);
  if (!task) return;

  task.status = status;
  saveTasks();
  renderBoard();
}

document.querySelectorAll(".task-list").forEach((list) => {
  list.addEventListener("dragover", (e) => e.preventDefault());

  list.addEventListener("drop", (e) => {
    e.preventDefault();
    const column = list.closest(".column");
    const taskId = document.querySelector(".dragging")?.dataset.id;
    if (!taskId) return;

    updateTaskStatus(taskId, column.dataset.status);
  });
});

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function loadTasks() {
  const stored = localStorage.getItem(STORAGE_KEY);
  tasks = stored ? JSON.parse(stored) : [];
}

document.addEventListener("DOMContentLoaded", () => {
  loadTasks();
  renderBoard();
});
