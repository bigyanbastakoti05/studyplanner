const form = document.getElementById("task-form");
const list = document.getElementById("task-list");
const filterButtons = document.querySelectorAll("nav button");

let tasks = loadTasks();
let filter = "all";

// Read saved tasks from the browser
function loadTasks() {
  try {
    return JSON.parse(localStorage.getItem("tasks")) || [];
  } catch {
    return [];
  }
}

function saveTasks() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

// Today's date as YYYY-MM-DD in the user's own time zone
function today() {
  const d = new Date();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${month}-${day}`;
}

// Draw the list and progress bar again after any change
function render() {
  list.innerHTML = "";

  // Earliest deadline first
  tasks.sort((a, b) => a.due.localeCompare(b.due));

  const visible = tasks.filter((task) => {
    if (filter === "pending") return !task.done;
    if (filter === "done") return task.done;
    return true;
  });

  visible.forEach((task) => {
    const li = document.createElement("li");
    const overdue = !task.done && task.due < today();
    if (task.done) li.classList.add("done");
    if (overdue) li.classList.add("overdue");

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.done;
    checkbox.setAttribute("aria-label", "Mark as done");
    checkbox.addEventListener("change", () => {
      task.done = checkbox.checked;
      saveTasks();
      render();
    });

    // textContent keeps typed text from running as HTML
    const info = document.createElement("div");
    info.className = "info";
    const title = document.createElement("span");
    title.className = "title";
    title.textContent = task.title;
    const date = document.createElement("small");
    date.textContent = `Due: ${task.due}${overdue ? " (overdue)" : ""}`;
    info.append(title, date);

    const remove = document.createElement("button");
    remove.textContent = "Delete";
    remove.addEventListener("click", () => {
      tasks = tasks.filter((t) => t !== task);
      saveTasks();
      render();
    });

    li.append(checkbox, info, remove);
    list.append(li);
  });

  const done = tasks.filter((t) => t.done).length;
  document.getElementById("progress-text").textContent =
    `${done} of ${tasks.length} tasks completed`;
  document.getElementById("progress").value = tasks.length ? done / tasks.length : 0;
  document.getElementById("empty").hidden = visible.length > 0;
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const title = document.getElementById("title").value.trim();
  const due = document.getElementById("due").value;
  if (!title || !due) return;

  tasks.push({ title, due, done: false });
  saveTasks();
  form.reset();
  render();
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    filter = button.dataset.filter;
    filterButtons.forEach((b) => b.classList.toggle("active", b === button));
    render();
  });
});

render();
