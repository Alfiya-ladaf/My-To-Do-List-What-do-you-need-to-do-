// =============================================
// app.js — To-Do List Logic
//
// How it works at a high level:
//   1. We store tasks as an array of objects in localStorage.
//   2. Every time something changes, we save to localStorage and redraw the list.
//   3. Each task object looks like: { id, text, completed, dueDate }
//      dueDate is a string "YYYY-MM-DD" or "" if no date was set.
// =============================================


// ── 1. GRAB REFERENCES TO HTML ELEMENTS ─────────────────────────────────────
// document.getElementById() finds an element by its id="" attribute.

const taskInput  = document.getElementById("taskInput");   // the text box
const dateInput  = document.getElementById("dateInput");   // the date picker
const addBtn     = document.getElementById("addBtn");      // the "Add" button
const taskList   = document.getElementById("taskList");    // the <ul> list
const taskCount  = document.getElementById("taskCount");   // "X tasks left" text
const clearBtn   = document.getElementById("clearBtn");    // "Clear Completed" button
const filterBtns = document.querySelectorAll(".filter-btn"); // all 3 filter buttons


// ── 2. APP STATE ─────────────────────────────────────────────────────────────
// tasks      : array that holds every task object
// activeFilter: which tab is selected — "all", "active", or "completed"

let tasks        = [];
let activeFilter = "all";


// ── 3. LOCALSTORAGE HELPERS ──────────────────────────────────────────────────
// localStorage is a simple key/value store built into every browser.
// It survives page refreshes (unlike normal variables).
// We store our tasks as a JSON string and parse it back when the page loads.

function saveTasks() {
  // JSON.stringify converts our array → plain text so it can be stored
  localStorage.setItem("todo-tasks", JSON.stringify(tasks));
}

function loadTasks() {
  const stored = localStorage.getItem("todo-tasks");
  // If there is nothing stored yet, stored === null, so we default to []
  tasks = stored ? JSON.parse(stored) : [];
}


// ── 4. GENERATE A UNIQUE ID ──────────────────────────────────────────────────
// We need each task to have a unique id so we can find and remove it later.
// Date.now() returns milliseconds since 1970 — always increasing, always unique.

function generateId() {
  return Date.now().toString();
}


// ── 5. ADD A TASK ────────────────────────────────────────────────────────────

function addTask() {
  // .trim() removes extra spaces from both ends of the text
  const text = taskInput.value.trim();

  // Don't add an empty task
  if (text === "") {
    taskInput.focus();      // put the cursor back in the box
    return;
  }

  // Build the task object — dueDate is "" when no date was chosen
  const newTask = {
    id: generateId(),
    text: text,
    completed: false,
    dueDate: dateInput.value,   // "YYYY-MM-DD" string, or "" if blank
  };

  tasks.push(newTask);     // add to our array
  saveTasks();             // persist to localStorage
  render();                // redraw the list

  taskInput.value = "";    // clear the text box
  dateInput.value  = "";   // clear the date picker
  taskInput.focus();       // keep focus so user can type the next task
}


// ── 6. TOGGLE COMPLETE ───────────────────────────────────────────────────────
// Called when a checkbox is clicked. Flips completed true ↔ false.

function toggleTask(id) {
  // .find() returns the first item where the condition is true
  const task = tasks.find((t) => t.id === id);
  if (task) {
    task.completed = !task.completed;  // flip the boolean
    saveTasks();
    render();
  }
}


// ── 7. DELETE A TASK ─────────────────────────────────────────────────────────
// Called when the × button is clicked. Removes the task from the array.

function deleteTask(id) {
  // .filter() keeps only items where the condition is true (i.e., skip the deleted one)
  tasks = tasks.filter((t) => t.id !== id);
  saveTasks();
  render();
}


// ── 8. CLEAR ALL COMPLETED TASKS ─────────────────────────────────────────────

function clearCompleted() {
  tasks = tasks.filter((t) => !t.completed);
  saveTasks();
  render();
}


// ── 9. SET THE ACTIVE FILTER ─────────────────────────────────────────────────

function setFilter(filter) {
  activeFilter = filter;

  // Update which button looks "active" (highlighted)
  filterBtns.forEach((btn) => {
    // dataset.filter reads the data-filter="..." attribute we put in the HTML
    if (btn.dataset.filter === filter) {
      btn.classList.add("active");
    } else {
      btn.classList.remove("active");
    }
  });

  render();
}


// ── 10. RENDER (DRAW) THE TASK LIST ──────────────────────────────────────────
// This is the main drawing function. It clears the list and rebuilds it
// from scratch every time something changes.

// Helper: given a "YYYY-MM-DD" string, return a display label + status.
// We compare dates as plain strings — "YYYY-MM-DD" sorts correctly.
function getDueDateInfo(dueDate) {
  if (!dueDate) return null;                 // no date set

  // Today's date in the same "YYYY-MM-DD" format
  const today = new Date();
  const yyyy  = today.getFullYear();
  const mm    = String(today.getMonth() + 1).padStart(2, "0");
  const dd    = String(today.getDate()).padStart(2, "0");
  const todayStr = `${yyyy}-${mm}-${dd}`;

  // Build a human-readable label (e.g. "26 Nov 2026")
  const [y, m, d] = dueDate.split("-");
  const label = new Date(y, m - 1, d).toLocaleDateString("en-GB", {
    day: "numeric", month: "short", year: "numeric"
  });

  if (dueDate < todayStr)  return { label, status: "overdue" };
  if (dueDate === todayStr) return { label: `Today · ${label}`, status: "today" };
  return { label, status: "upcoming" };
}

function render() {
  // Decide which tasks to show based on the active filter
  let visibleTasks;
  if (activeFilter === "active") {
    visibleTasks = tasks.filter((t) => !t.completed);
  } else if (activeFilter === "completed") {
    visibleTasks = tasks.filter((t) => t.completed);
  } else {
    visibleTasks = tasks; // "all" — show everything
  }

  // Clear whatever is in the list right now
  taskList.innerHTML = "";

  // Show a friendly message when there are no tasks to display
  if (visibleTasks.length === 0) {
    const msg = document.createElement("li");
    msg.className = "empty-message";
    if (tasks.length === 0) {
      msg.textContent = "No tasks yet — add one above! 🎉";
    } else {
      msg.textContent = "Nothing here.";
    }
    taskList.appendChild(msg);
  }

  // Build a <li> element for each visible task
  visibleTasks.forEach((task) => {
    const dueDateInfo = getDueDateInfo(task.dueDate);

    // Create the <li> — add extra class when overdue and not yet completed
    const li = document.createElement("li");
    let liClass = "task-item";
    if (task.completed)                               liClass += " completed";
    if (dueDateInfo && dueDateInfo.status === "overdue" && !task.completed) liClass += " overdue";
    if (dueDateInfo && dueDateInfo.status === "today"   && !task.completed) liClass += " due-today";
    li.className = liClass;

    // Create the checkbox
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.completed;
    // When the checkbox changes, toggle this task
    checkbox.addEventListener("change", () => toggleTask(task.id));

    // Right side: stack task text + optional due date badge vertically
    const textWrapper = document.createElement("div");
    textWrapper.className = "task-body";

    // Create the label that shows the task text
    const label = document.createElement("span");
    label.className = "task-text";
    label.textContent = task.text;
    textWrapper.appendChild(label);

    // If there is a due date, add a small badge below the task text
    if (dueDateInfo) {
      const badge = document.createElement("span");
      badge.className = `due-badge due-${dueDateInfo.status}`;
      badge.textContent = `📅 ${dueDateInfo.label}`;
      textWrapper.appendChild(badge);
    }

    // Create the delete (×) button
    const deleteBtn = document.createElement("button");
    deleteBtn.className = "delete-btn";
    deleteBtn.innerHTML = "&#x2715;";   // × character
    deleteBtn.title = "Delete task";
    deleteBtn.addEventListener("click", () => deleteTask(task.id));

    // Put checkbox → textWrapper → delete button inside the <li>
    li.appendChild(checkbox);
    li.appendChild(textWrapper);
    li.appendChild(deleteBtn);

    // Add the <li> to the <ul>
    taskList.appendChild(li);
  });

  // Update the footer counter (count only non-completed tasks)
  const remaining = tasks.filter((t) => !t.completed).length;
  taskCount.textContent = remaining === 1 ? "1 task left" : `${remaining} tasks left`;
}


// ── 11. EVENT LISTENERS ───────────────────────────────────────────────────────
// Hook up buttons and keyboard shortcuts.

// "Add" button click
addBtn.addEventListener("click", addTask);

// Pressing Enter inside the text box also adds a task
taskInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    addTask();
  }
});

// Filter buttons (All / Active / Completed)
filterBtns.forEach((btn) => {
  btn.addEventListener("click", () => setFilter(btn.dataset.filter));
});

// "Clear Completed" button
clearBtn.addEventListener("click", clearCompleted);


// ── 12. STARTUP ───────────────────────────────────────────────────────────────
// When the page first loads, read saved tasks from localStorage, then draw.

loadTasks();
render();
