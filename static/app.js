const tabs = document.querySelectorAll(".tab");
const pages = document.querySelectorAll(".page");
const openTabButtons = document.querySelectorAll("[data-open-tab]");

function openTab(tabName) {
  tabs.forEach((tab) => {
    tab.classList.toggle("active", tab.dataset.tab === tabName);
  });

  pages.forEach((page) => {
    page.classList.toggle("active", page.id === tabName);
  });

  if (tabName === "stats") {
    loadStats();
  }

  if (tabName === "notes") {
    loadNotes();
  }
}

tabs.forEach((tab) => {
  tab.addEventListener("click", () => openTab(tab.dataset.tab));
});

openTabButtons.forEach((button) => {
  button.addEventListener("click", () => openTab(button.dataset.openTab));
});

async function loadStats() {
  const response = await fetch("/api/stats");
  const data = await response.json();

  document.querySelector("#stat-projects").textContent = data.projects;
  document.querySelector("#stat-tasks").textContent = data.tasks_done;
  document.querySelector("#stat-uptime").textContent = data.uptime;
  document.querySelector("#stat-clients").textContent = data.clients;
}

const noteForm = document.querySelector("#note-form");
const noteTitle = document.querySelector("#note-title");
const noteText = document.querySelector("#note-text");
const noteError = document.querySelector("#note-error");
const notesList = document.querySelector("#notes-list");

async function loadNotes() {
  const response = await fetch("/api/notes");
  const notes = await response.json();

  notesList.innerHTML = "";

  if (!notes.length) {
    notesList.innerHTML = `
      <div class="note">
        <h3>Пока заметок нет</h3>
        <p>Создай первую заметку слева.</p>
      </div>
    `;
    return;
  }

  notes.forEach((note) => {
    const article = document.createElement("article");
    article.className = "note";
    article.innerHTML = `
      <div class="note-top">
        <div>
          <h3>${escapeHtml(note.title)}</h3>
          <time>${escapeHtml(note.created_at)}</time>
        </div>
        <button class="delete-note" data-id="${note.id}">Удалить</button>
      </div>
      <p>${escapeHtml(note.text)}</p>
    `;
    notesList.appendChild(article);
  });
}

noteForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  noteError.textContent = "";

  const response = await fetch("/api/notes", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      title: noteTitle.value,
      text: noteText.value
    })
  });

  const data = await response.json();

  if (!response.ok) {
    noteError.textContent = data.error || "Ошибка сохранения";
    return;
  }

  noteTitle.value = "";
  noteText.value = "";
  await loadNotes();
});

notesList.addEventListener("click", async (event) => {
  const button = event.target.closest(".delete-note");
  if (!button) return;

  await fetch(`/api/notes/${button.dataset.id}`, {
    method: "DELETE"
  });

  await loadNotes();
});

const contactForm = document.querySelector("#contact-form");
const contactResult = document.querySelector("#contact-result");

contactForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  contactResult.textContent = "";

  const response = await fetch("/api/contact", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      name: document.querySelector("#contact-name").value,
      email: document.querySelector("#contact-email").value,
      message: document.querySelector("#contact-message").value
    })
  });

  const data = await response.json();
  contactResult.textContent = data.message || data.error;
});

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

loadStats();
