const API_BASE = "http://127.0.0.1:8000";

const els = {
  body: document.getElementById("rosterBody"),
  table: document.getElementById("rosterTable"),
  count: document.getElementById("studentCount"),
  search: document.getElementById("searchInput"),
  addBtn: document.getElementById("addBtn"),
  emptyAddBtn: document.getElementById("emptyAddBtn"),
  emptyState: document.getElementById("emptyState"),
  loadingState: document.getElementById("loadingState"),
  apiError: document.getElementById("apiError"),
  apiOffline: document.getElementById("apiOffline"),
  apiUrlLabel: document.getElementById("apiUrlLabel"),

  overlay: document.getElementById("overlay"),
  cardTitle: document.getElementById("cardTitle"),
  form: document.getElementById("studentForm"),
  studentId: document.getElementById("studentId"),
  firstName: document.getElementById("firstName"),
  lastName: document.getElementById("lastName"),
  email: document.getElementById("email"),
  age: document.getElementById("age"),
  formError: document.getElementById("formError"),
  cancelBtn: document.getElementById("cancelBtn"),
  saveBtn: document.getElementById("saveBtn"),

  confirmOverlay: document.getElementById("confirmOverlay"),
  confirmText: document.getElementById("confirmText"),
  confirmCancelBtn: document.getElementById("confirmCancelBtn"),
  confirmDeleteBtn: document.getElementById("confirmDeleteBtn"),

  toast: document.getElementById("toast"),
};

els.apiUrlLabel.textContent = API_BASE;

let students = [];
let pendingDeleteId = null;

// ---------- data loading ----------

async function loadStudents() {
  els.loadingState.hidden = false;
  els.apiOffline.hidden = true;
  els.apiError.hidden = true;
  els.table.hidden = true;
  els.emptyState.hidden = true;

  try {
    const res = await fetch(`${API_BASE}/students/`);
    if (!res.ok) throw new Error(`Server responded with ${res.status}`);
    students = await res.json();
    render();
  } catch (err) {
    els.apiOffline.hidden = false;
    els.loadingState.hidden = true;
  }
}

function render() {
  const query = els.search.value.trim().toLowerCase();
  const filtered = query
    ? students.filter((s) =>
        `${s.first_name} ${s.last_name} ${s.email}`.toLowerCase().includes(query)
      )
    : students;

  els.count.textContent = students.length;
  els.loadingState.hidden = true;

  if (students.length === 0) {
    els.table.hidden = true;
    els.emptyState.hidden = false;
    return;
  }

  els.emptyState.hidden = true;
  els.table.hidden = false;
  els.body.innerHTML = filtered
    .map(
      (s, i) => `
      <tr data-id="${s.id}">
        <td class="num-cell">${i + 1}</td>
        <td>
          <div class="student-name">${escapeHtml(s.first_name)} ${escapeHtml(s.last_name)}</div>
        </td>
        <td class="student-email">${escapeHtml(s.email)}</td>
        <td class="num-cell">${s.age ?? "—"}</td>
        <td>
          <div class="row-actions">
            <button class="icon-btn" data-action="edit" data-id="${s.id}">Edit</button>
            <button class="icon-btn danger" data-action="delete" data-id="${s.id}">Delete</button>
          </div>
        </td>
      </tr>`
    )
    .join("");
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str ?? "";
  return div.innerHTML;
}

// ---------- add / edit modal ----------

function openAddModal() {
  closeConfirm(); // never allow both modals open at once
  els.cardTitle.textContent = "New student";
  els.studentId.value = "";
  els.form.reset();
  els.formError.hidden = true;
  els.overlay.hidden = false;
  els.firstName.focus();
}

function openEditModal(id) {
  closeConfirm(); // never allow both modals open at once
  const student = students.find((s) => s.id === Number(id));
  if (!student) return;
  els.cardTitle.textContent = "Edit student";
  els.studentId.value = student.id;
  els.firstName.value = student.first_name;
  els.lastName.value = student.last_name;
  els.email.value = student.email;
  els.age.value = student.age ?? "";
  els.formError.hidden = true;
  els.overlay.hidden = false;
  els.firstName.focus();
}

function closeModal() {
  els.overlay.hidden = true;
}

async function handleSubmit(e) {
  e.preventDefault();
  els.formError.hidden = true;

  const payload = {
    first_name: els.firstName.value.trim(),
    last_name: els.lastName.value.trim(),
    email: els.email.value.trim(),
    age: els.age.value === "" ? null : Number(els.age.value),
  };

  const id = els.studentId.value;
  const isEdit = Boolean(id);
  const url = isEdit ? `${API_BASE}/students/${id}` : `${API_BASE}/students/`;
  const method = isEdit ? "PUT" : "POST";

  els.saveBtn.disabled = true;
  els.saveBtn.textContent = "Saving…";

  try {
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (res.status === 409) {
      const body = await res.json();
      showFormError(body.detail || "That email is already in use.");
      return;
    }
    if (res.status === 422) {
      showFormError("Please check the fields — something's not valid.");
      return;
    }
    if (!res.ok) {
      showFormError("Something went wrong saving this student.");
      return;
    }

    closeModal();
    showToast(isEdit ? "Student updated" : "Student added");
    await loadStudents();
  } catch (err) {
    showFormError("Can't reach the API. Is the server running?");
  } finally {
    els.saveBtn.disabled = false;
    els.saveBtn.textContent = "Save";
  }
}

function showFormError(msg) {
  els.formError.textContent = msg;
  els.formError.hidden = false;
}

// ---------- delete confirm ----------

function openConfirm(id) {
  closeModal(); // never allow both modals open at once
  const student = students.find((s) => s.id === Number(id));
  if (!student) return;
  pendingDeleteId = id;
  els.confirmText.textContent = `Remove ${student.first_name} ${student.last_name} from the roster? This can't be undone.`;
  els.confirmOverlay.hidden = false;
}

function closeConfirm() {
  els.confirmOverlay.hidden = true;
  pendingDeleteId = null;
}

async function handleConfirmDelete() {
  if (!pendingDeleteId) return;
  try {
    const res = await fetch(`${API_BASE}/students/${pendingDeleteId}`, { method: "DELETE" });
    if (!res.ok && res.status !== 204) throw new Error("Delete failed");
    closeConfirm();
    showToast("Student removed");
    await loadStudents();
  } catch (err) {
    closeConfirm();
    showToast("Couldn't remove student — try again", true);
  }
}

// ---------- toast ----------

let toastTimer = null;
function showToast(message, isError = false) {
  els.toast.textContent = message;
  els.toast.className = isError ? "toast error" : "toast";
  els.toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    els.toast.hidden = true;
  }, 2600);
}

// ---------- events ----------

els.addBtn.addEventListener("click", openAddModal);
els.emptyAddBtn.addEventListener("click", openAddModal);
els.cancelBtn.addEventListener("click", closeModal);
els.overlay.addEventListener("click", (e) => {
  if (e.target === els.overlay) closeModal();
});
els.form.addEventListener("submit", handleSubmit);

els.confirmCancelBtn.addEventListener("click", closeConfirm);
els.confirmDeleteBtn.addEventListener("click", handleConfirmDelete);
els.confirmOverlay.addEventListener("click", (e) => {
  if (e.target === els.confirmOverlay) closeConfirm();
});

els.body.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-action]");
  if (!btn) return;
  const { action, id } = btn.dataset;
  if (action === "edit") openEditModal(id);
  if (action === "delete") openConfirm(id);
});

els.search.addEventListener("input", render);

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    if (!els.overlay.hidden) closeModal();
    if (!els.confirmOverlay.hidden) closeConfirm();
  }
});

loadStudents();
