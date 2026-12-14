// Theme toggle
const themeToggle = document.getElementById("theme-toggle");
const html = document.documentElement;

// Check for saved theme preference or use system preference
const savedTheme =
  localStorage.getItem("theme") ||
  (window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light");

// Apply the saved theme
html.classList.add(savedTheme);
localStorage.setItem("theme", savedTheme);

themeToggle.addEventListener("click", () => {
  html.classList.toggle("dark");
  const theme = html.classList.contains("dark") ? "dark" : "light";
  localStorage.setItem("theme", theme);
});
// Sample data
let notes = [
  {
    id: 1,
    title: "Welcome to Notionary",
    content:
      '# Welcome to Notionary\n\nThis is a **markdown** note-taking app with:\n- Rich text formatting\n- To-Do lists\n- Dark/Light theme\n- And more!\n\n```javascript\nconsole.log("Hello World!");\n```',
    type: "note",
    favorite: true,
    lastEdited: new Date(),
    tags: ["Personal"],
  },
  {
    id: 2,
    title: "Shopping List",
    content: "",
    type: "todo",
    favorite: false,
    lastEdited: new Date(),
    tasks: [
      { id: 1, text: "Milk", completed: false },
      { id: 2, text: "Eggs", completed: true },
      { id: 3, text: "Bread", completed: false },
    ],
    tags: ["Personal"],
  },
  {
    id: 3,
    title: "Project Ideas",
    content:
      '## Project Ideas\n\n1. **Personal Finance Tracker**\n2. Recipe Manager\n3. Fitness Progress App\n',
    type: "note",
    favorite: false,
    lastEdited: new Date(Date.now() - 86400000), // Yesterday
    tags: ["Work", "Ideas"],
  },
];
// DOM Elements
const notesListContainer = document.getElementById("notes-list");
const noteEditorContainer = document.getElementById("note-editor-container");
const todoEditorContainer = document.getElementById("todo-editor-container");
const newNoteBtn = document.getElementById("new-note-btn");
const closeEditorBtn = document.getElementById("close-editor-btn");
const closeTodoBtn = document.getElementById("close-todo-btn");
const saveNoteBtn = document.getElementById("save-note-btn");
const saveTodoBtn = document.getElementById("save-todo-btn");
const noteTitle = document.getElementById("note-title");
const noteContent = document.getElementById("note-content");
const todoTitle = document.getElementById("todo-title");
const newTaskInput = document.getElementById("new-task-input");
const addTaskBtn = document.getElementById("add-task-btn");
const tasksList = document.getElementById("tasks-list");
const tasksCount = document.getElementById("tasks-count");
const completedCount = document.getElementById("completed-count");
const notePreview = document.getElementById("note-preview");
const lastSaved = document.getElementById("last-saved");
const favoriteBtn = document.getElementById("favorite-btn");
const favoriteTodoBtn = document.getElementById("favorite-todo-btn");
const deleteNoteBtn = document.getElementById("delete-note-btn");
const deleteTodoBtn = document.getElementById("delete-todo-btn");
const allNotesBtn = document.getElementById("all-notes");
const todoListBtn = document.getElementById("todo-list");
const favoritesBtn = document.getElementById("favorites");
const trashBtn = document.getElementById("trash");
// Current note/todo being edited
let currentNote = null;
let currentTodo = null;
// Render notes list
function renderNotesList(filter = "all") {
  notesListContainer.innerHTML = "";

  let filteredNotes = notes;

  if (filter === "todo") {
    filteredNotes = notes.filter((note) => note.type === "todo");
  } else if (filter === "favorites") {
    filteredNotes = notes.filter((note) => note.favorite);
  } else if (filter === "trash") {
    filteredNotes = notes.filter((note) => note.deleted);
  }

  filteredNotes.forEach((note) => {
    const noteCard = document.createElement("div");
    noteCard.className =
      "note-card bg-white dark:bg-gray-800 rounded-lg shadow p-4 cursor-pointer transition-all duration-200 border border-gray-200 dark:border-gray-700";
    noteCard.dataset.id = note.id;

    const title = document.createElement("h3");
    title.className = "font-semibold text-lg mb-2 truncate";
    title.textContent = note.title;

    const contentPreview = document.createElement("p");
    contentPreview.className =
      "text-gray-600 dark:text-gray-400 text-sm mb-3 line-clamp-2";

    if (note.type === "note") {
      // Create a simple preview (remove markdown syntax)
      const plainText = note.content
        .replace(/^#+\s+/gm, "") // Remove headings
        .replace(/\*\*(.*?)\*\*/g, "$1") // Remove bold
        .replace(/\*(.*?)\*/g, "$1") // Remove italic
        .replace(/`(.*?)`/g, "$1") // Remove code
        .replace(/!?\[(.*?)\]\(.*?\)/g, "$1") // Remove links/images
        .replace(/^\s*[-*+]\s/gm, "") // Remove list markers
        .substring(0, 100); // Limit length

      contentPreview.textContent = plainText;
    } else if (note.type === "todo") {
      const totalTasks = note.tasks.length;
      const completedTasks = note.tasks.filter((task) => task.completed).length;
      contentPreview.textContent = `${completedTasks} of ${totalTasks} tasks completed`;
    }

    const footer = document.createElement("div");
    footer.className =
      "flex justify-between items-center text-xs text-gray-500 dark:text-gray-400";

    const date = document.createElement("span");
    date.textContent = formatDate(note.lastEdited);

    const icons = document.createElement("div");
    icons.className = "flex space-x-2";

    if (note.favorite) {
      const starIcon = document.createElement("i");
      starIcon.className = "fas fa-star text-yellow-400";
      icons.appendChild(starIcon);
    }

    if (note.type === "todo") {
      const todoIcon = document.createElement("i");
      todoIcon.className = "fas fa-tasks";
      icons.appendChild(todoIcon);
    }

    footer.appendChild(date);
    footer.appendChild(icons);

    noteCard.appendChild(title);
    noteCard.appendChild(contentPreview);
    noteCard.appendChild(footer);

    noteCard.addEventListener("click", () => {
      if (note.type === "note") {
        openNoteEditor(note);
      } else {
        openTodoEditor(note);
      }
    });

    notesListContainer.appendChild(noteCard);
  });

  // Add empty state if no notes
  if (filteredNotes.length === 0) {
    const emptyState = document.createElement("div");
    emptyState.className = "col-span-full text-center py-10";

    const icon = document.createElement("i");
    icon.className = "fas fa-sticky-note text-4xl mb-4 text-gray-400";

    const message = document.createElement("p");
    message.className = "text-gray-500 dark:text-gray-400";

    if (filter === "todo") {
      message.textContent = "No to-do lists found. Create one to get started!";
    } else if (filter === "favorites") {
      message.textContent =
        "No favorite notes found. Star a note to add it here!";
    } else if (filter === "trash") {
      message.textContent = "Trash is empty. Deleted notes will appear here.";
    } else {
      message.textContent = "No notes found. Create one to get started!";
    }

    emptyState.appendChild(icon);
    emptyState.appendChild(message);
    notesListContainer.appendChild(emptyState);
  }
}
// Format date for display
function formatDate(date) {
  const now = new Date();
  const diffInDays = Math.floor((now - date) / (1000 * 60 * 60 * 24));

  if (diffInDays === 0) {
    return "Today";
  } else if (diffInDays === 1) {
    return "Yesterday";
  } else if (diffInDays < 7) {
    return `${diffInDays} days ago`;
  } else {
    return date.toLocaleDateString();
  }
}
// Open note editor
function openNoteEditor(note = null) {
  // Hide todo editor if open
  todoEditorContainer.classList.add("hidden");

  // Set current note
  currentNote = note;

  if (note) {
    // Editing existing note
    noteTitle.value = note.title;
    noteContent.value = note.content;
    favoriteBtn.innerHTML = note.favorite
      ? '<i class="fas fa-star text-yellow-400"></i>'
      : '<i class="far fa-star"></i>';
    updatePreview();
  } else {
    // Creating new note
    noteTitle.value = "";
    noteContent.value = "";
    favoriteBtn.innerHTML = '<i class="far fa-star"></i>';
    notePreview.innerHTML = "";
    lastSaved.textContent = "Not saved yet";
    currentNote = {
      id: Date.now(),
      title: "",
      content: "",
      type: "note",
      favorite: false,
      lastEdited: new Date(),
      tags: [],
    };
  }

  // Show editor
  noteEditorContainer.classList.remove("hidden");
  noteEditorContainer.classList.add("slide-in");

  // Focus on title
  noteTitle.focus();
}
// Open todo editor
function openTodoEditor(todo = null) {
  // Hide note editor if open
  noteEditorContainer.classList.add("hidden");

  // Set current todo
  currentTodo = todo;

  if (todo) {
    // Editing existing todo
    todoTitle.value = todo.title;
    favoriteTodoBtn.innerHTML = todo.favorite
      ? '<i class="fas fa-star text-yellow-400"></i>'
      : '<i class="far fa-star"></i>';
    renderTasks(todo.tasks);
    updateTaskCounts(todo.tasks);
  } else {
    // Creating new todo
    todoTitle.value = "";
    favoriteTodoBtn.innerHTML = '<i class="far fa-star"></i>';
    tasksList.innerHTML = "";
    tasksCount.textContent = "0";
    completedCount.textContent = "0";
    currentTodo = {
      id: Date.now(),
      title: "",
      type: "todo",
      favorite: false,
      lastEdited: new Date(),
      tasks: [],
      tags: [],
    };
  }

  // Show editor
  todoEditorContainer.classList.remove("hidden");
  todoEditorContainer.classList.add("slide-in");

  // Focus on title
  todoTitle.focus();
}
// Close editors
function closeEditors() {
  noteEditorContainer.classList.add("hidden");
  todoEditorContainer.classList.add("hidden");
  currentNote = null;
  currentTodo = null;
}
// Render tasks for todo list
function renderTasks(tasks) {
  tasksList.innerHTML = "";

  tasks.forEach((task) => {
    const taskItem = document.createElement("div");
    taskItem.className =
      "task-item flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors";
    taskItem.dataset.taskId = task.id;

    const leftSide = document.createElement("div");
    leftSide.className = "flex items-center";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className =
      "mr-3 h-5 w-5 rounded border-gray-300 text-primary-light dark:text-primary-dark focus:ring-primary-light dark:focus:ring-primary-dark";
    checkbox.checked = task.completed;
    checkbox.addEventListener("change", () => {
      task.completed = checkbox.checked;
      updateTaskCounts(tasks);
      const text = taskItem.querySelector(".task-text");
      if (task.completed) {
        text.classList.add("task-completed");
      } else {
        text.classList.remove("task-completed");
      }
    });

    const text = document.createElement("span");
    text.className = `task-text ${task.completed ? "task-completed" : ""}`;
    text.textContent = task.text;

    leftSide.appendChild(checkbox);
    leftSide.appendChild(text);

    const rightSide = document.createElement("div");
    rightSide.className = "task-actions flex space-x-2";

    const editBtn = document.createElement("button");
    editBtn.className =
      "p-1 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300";
    editBtn.innerHTML = '<i class="fas fa-pencil-alt"></i>';
    editBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      editTask(task, taskItem);
    });

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "p-1 text-gray-500 hover:text-red-500";
    deleteBtn.innerHTML = '<i class="fas fa-trash"></i>';
    deleteBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      deleteTask(task.id);
    });

    rightSide.appendChild(editBtn);
    rightSide.appendChild(deleteBtn);

    taskItem.appendChild(leftSide);
    taskItem.appendChild(rightSide);

    tasksList.appendChild(taskItem);
  });
}
// Edit task
function editTask(task, taskItem) {
  const textElement = taskItem.querySelector(".task-text");
  const originalText = task.text;

  const input = document.createElement("input");
  input.type = "text";
  input.value = originalText;
  input.className = "flex-1 p-1 border rounded dark:bg-gray-600";

  textElement.replaceWith(input);
  input.focus();

  const handleBlur = () => {
    const newText = input.value.trim();
    if (newText && newText !== originalText) {
      task.text = newText;
    }
    input.replaceWith(textElement);
    textElement.textContent = task.text;
    input.removeEventListener("blur", handleBlur);
    input.removeEventListener("keyup", handleKeyUp);
  };

  const handleKeyUp = (e) => {
    if (e.key === "Enter") {
      handleBlur();
    } else if (e.key === "Escape") {
      input.value = originalText;
      handleBlur();
    }
  };

  input.addEventListener("blur", handleBlur);
  input.addEventListener("keyup", handleKeyUp);
}
// Delete task
function deleteTask(taskId) {
  if (!currentTodo) return;

  currentTodo.tasks = currentTodo.tasks.filter((task) => task.id !== taskId);
  renderTasks(currentTodo.tasks);
  updateTaskCounts(currentTodo.tasks);
}
// Update task counts
function updateTaskCounts(tasks) {
  const total = tasks.length;
  const completed = tasks.filter((task) => task.completed).length;

  tasksCount.textContent = total;
  completedCount.textContent = completed;
}
// Save note
function saveNote() {
  if (!currentNote) return;

  currentNote.title = noteTitle.value;
  currentNote.content = noteContent.value;
  currentNote.lastEdited = new Date();

  // Check if this is a new note
  const existingIndex = notes.findIndex((n) => n.id === currentNote.id);

  if (existingIndex === -1) {
    // Add new note
    notes.unshift(currentNote);
  } else {
    // Update existing note
    notes[existingIndex] = currentNote;
  }

  // Update last saved time
  lastSaved.textContent = "Just now";

  // Re-render notes list
  renderNotesList();
}
// Save todo
function saveTodo() {
  if (!currentTodo) return;

  currentTodo.title = todoTitle.value;
  currentTodo.lastEdited = new Date();

  // Check if this is a new todo
  const existingIndex = notes.findIndex((n) => n.id === currentTodo.id);

  if (existingIndex === -1) {
    // Add new todo
    notes.unshift(currentTodo);
  } else {
    // Update existing todo
    notes[existingIndex] = currentTodo;
  }

  // Re-render notes list
  renderNotesList();
}
// Delete current note
function deleteCurrentNote() {
  if (!currentNote) return;

  // In a real app, you might move to trash instead of deleting
  notes = notes.filter((n) => n.id !== currentNote.id);
  closeEditors();
  renderNotesList();
}
// Delete current todo
function deleteCurrentTodo() {
  if (!currentTodo) return;

  // In a real app, you might move to trash instead of deleting
  notes = notes.filter((n) => n.id !== currentTodo.id);
  closeEditors();
  renderNotesList();
}
// Toggle favorite for current note
function toggleFavorite() {
  if (!currentNote) return;

  currentNote.favorite = !currentNote.favorite;
  favoriteBtn.innerHTML = currentNote.favorite
    ? '<i class="fas fa-star text-yellow-400"></i>'
    : '<i class="far fa-star"></i>';
}
// Toggle favorite for current todo
function toggleTodoFavorite() {
  if (!currentTodo) return;

  currentTodo.favorite = !currentTodo.favorite;
  favoriteTodoBtn.innerHTML = currentTodo.favorite
    ? '<i class="fas fa-star text-yellow-400"></i>'
    : '<i class="far fa-star"></i>';
}
// Add new task
function addNewTask() {
  if (!currentTodo) return;

  const taskText = newTaskInput.value.trim();
  if (!taskText) return;

  const newTask = {
    id: Date.now(),
    text: taskText,
    completed: false,
  };

  currentTodo.tasks.push(newTask);
  renderTasks(currentTodo.tasks);
  updateTaskCounts(currentTodo.tasks);

  // Clear input
  newTaskInput.value = "";
  newTaskInput.focus();
}
// Update markdown preview
function updatePreview() {
  if (!currentNote) return;

  // Simple markdown parsing (in a real app, use a proper library like marked.js)
  let html = currentNote.content
    .replace(/^# (.*$)/gm, "<h1>$1</h1>")
    .replace(/^## (.*$)/gm, "<h2>$1</h2>")
    .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.*?)\*/g, "<em>$1</em>")
    .replace(/`(.*?)`/g, "<code>$1</code>")
    .replace(/!\[(.*?)\]\((.*?)\)/g, '<img src="$2" alt="$1">')
    .replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2">$1</a>')
    .replace(/^\s*\*\s(.*$)/gm, "<li>$1</li>")
    .replace(/^\s*-\s(.*$)/gm, "<li>$1</li>")
    .replace(/^\s*\+\s(.*$)/gm, "<li>$1</li>")
    .replace(/^\s*\d+\.\s(.*$)/gm, "<li>$1</li>")
    .replace(/^>\s(.*$)/gm, "<blockquote>$1</blockquote>")
    .replace(/```([\s\S]*?)```/g, "<pre>$1</pre>");

  // Convert line breaks to <br>
  html = html.replace(/\n/g, "<br>");

  notePreview.innerHTML = html;
}
// Initialize editor toolbar
function initToolbar() {
  const buttons = document.querySelectorAll(".editor-toolbar button");

  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      const command = button.dataset.command;
      const textarea = noteContent;
      const startPos = textarea.selectionStart;
      const endPos = textarea.selectionEnd;
      const selectedText = textarea.value.substring(startPos, endPos);
      let newText = "";

      switch (command) {
        case "bold":
          newText = `**${selectedText}**`;
          break;
        case "italic":
          newText = `*${selectedText}*`;
          break;
        case "heading":
          newText = `## ${selectedText}`;
          break;
        case "quote":
          newText = `> ${selectedText}`;
          break;
        case "ul":
          newText = `- ${selectedText}`;
          break;
        case "ol":
          newText = `1. ${selectedText}`;
          break;
        case "code":
          newText = `\`${selectedText}\``;
          break;
        case "link":
          newText = `[${selectedText}](url)`;
          break;
        case "image":
          newText = `![${selectedText}](image-url)`;
          break;
      }

      // Insert the new text
      textarea.value =
        textarea.value.substring(0, startPos) +
        newText +
        textarea.value.substring(endPos);

      // Update cursor position
      const newCursorPos = startPos + newText.length;
      textarea.setSelectionRange(newCursorPos, newCursorPos);

      // Focus back on textarea
      textarea.focus();

      // Update preview
      currentNote.content = textarea.value;
      updatePreview();
    });
  });
}
// Event listeners
newNoteBtn.addEventListener("click", () => {
  openNoteEditor();
});

closeEditorBtn.addEventListener("click", closeEditors);
closeTodoBtn.addEventListener("click", closeEditors);

saveNoteBtn.addEventListener("click", saveNote);
saveTodoBtn.addEventListener("click", saveTodo);

deleteNoteBtn.addEventListener("click", deleteCurrentNote);
deleteTodoBtn.addEventListener("click", deleteCurrentTodo);

favoriteBtn.addEventListener("click", toggleFavorite);
favoriteTodoBtn.addEventListener("click", toggleTodoFavorite);

addTaskBtn.addEventListener("click", addNewTask);
newTaskInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") {
    addNewTask();
  }
});

noteContent.addEventListener("input", () => {
  if (currentNote) {
    currentNote.content = noteContent.value;
    updatePreview();
  }
});

allNotesBtn.addEventListener("click", () => {
  renderNotesList("all");
});

todoListBtn.addEventListener("click", () => {
  renderNotesList("todo");
});

favoritesBtn.addEventListener("click", () => {
  renderNotesList("favorites");
});

trashBtn.addEventListener("click", () => {
  renderNotesList("trash");
});
// Initialize
initToolbar();
renderNotesList();
