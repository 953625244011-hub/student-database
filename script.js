// ---------- DOM elements ----------
const nameInput = document.getElementById("name");
const rollInput = document.getElementById("roll");
const courseInput = document.getElementById("course");
const addBtn = document.getElementById("addBtn");
const addBtnText = document.getElementById("addBtnText");
const cancelBtn = document.getElementById("cancelBtn");
const formTitle = document.getElementById("formTitle");
const searchInput = document.getElementById("search");
const sortSelect = document.getElementById("sort");
const list = document.getElementById("list");
const toast = document.getElementById("toast");
const themeBtn = document.getElementById("themeBtn");

const totalCount = document.getElementById("totalCount");
const courseCount = document.getElementById("courseCount");
const latestName = document.getElementById("latestName");

// ---------- State ----------
let students = JSON.parse(localStorage.getItem("students")) || [];
let editId = null;

const avatarColors = ["#4f46e5", "#ec4899", "#10b981", "#f59e0b", "#3b82f6", "#8b5cf6", "#ef4444", "#14b8a6"];

// ---------- Helper functions ----------
const saveData = () => {
  localStorage.setItem("students", JSON.stringify(students));
};

// Prevents user input from being treated as HTML
const escapeHTML = (text) => {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
};

const getColor = (name) => {
  let sum = 0;
  for (const ch of name) sum += ch.charCodeAt(0);
  return avatarColors[sum % avatarColors.length];
};

const showToast = (message, type = "success") => {
  toast.textContent = message;
  toast.className = `toast show ${type}`;
  setTimeout(() => toast.classList.remove("show"), 2500);
};

// ---------- Stats ----------
const updateStats = () => {
  totalCount.textContent = students.length;

  const courses = new Set(students.map(s => s.course.toLowerCase()));
  courseCount.textContent = courses.size;

  latestName.textContent = students.length
    ? students[students.length - 1].name
    : "-";
};

// ---------- Filter, sort and display ----------
const getVisibleStudents = () => {
  const text = searchInput.value.toLowerCase().trim();

  let result = students.filter(s =>
    s.name.toLowerCase().includes(text) ||
    (s.roll || "").toLowerCase().includes(text) ||
    s.course.toLowerCase().includes(text)
  );

  switch (sortSelect.value) {
    case "newest":
      result.sort((a, b) => b.id - a.id);
      break;
    case "oldest":
      result.sort((a, b) => a.id - b.id);
      break;
    case "az":
      result.sort((a, b) => a.name.localeCompare(b.name));
      break;
    case "za":
      result.sort((a, b) => b.name.localeCompare(a.name));
      break;
  }
  return result;
};

const displayStudents = () => {
  const data = getVisibleStudents();
  updateStats();

  if (data.length === 0) {
    list.innerHTML = `
      <div class="empty">
        <i class="fa-solid fa-user-slash"></i>
        <h3>No students found</h3>
        <p>Add a new student or change your search.</p>
      </div>`;
    return;
  }

  list.innerHTML = data.map(s => `
    <div class="card">
      <div class="card-top">
        <div class="avatar" style="background:${getColor(s.name)}">
          ${escapeHTML(s.name.charAt(0).toUpperCase())}
        </div>
        <h4>${escapeHTML(s.name)}</h4>
      </div>
      <p class="info"><i class="fa-solid fa-id-card"></i> Roll No: ${escapeHTML(s.roll || "-")}</p>
      <p class="info"><i class="fa-solid fa-book"></i> Course: ${escapeHTML(s.course)}</p>
      <div class="card-actions">
        <button class="edit-btn" data-action="edit" data-id="${s.id}">
          <i class="fa-solid fa-pen"></i> Edit
        </button>
        <button class="delete-btn" data-action="delete" data-id="${s.id}">
          <i class="fa-solid fa-trash"></i> Delete
        </button>
      </div>
    </div>
  `).join("");
};

// ---------- Form handling ----------
const resetForm = () => {
  nameInput.value = "";
  rollInput.value = "";
  courseInput.value = "";
  editId = null;
  addBtnText.textContent = "Add Student";
  formTitle.innerHTML = '<i class="fa-solid fa-user-plus"></i> Add New Student';
  cancelBtn.classList.add("hidden");
};

const saveStudent = () => {
  const name = nameInput.value.trim();
  const roll = rollInput.value.trim();
  const course = courseInput.value.trim();

  if (!name || !roll || !course) {
    showToast("Please fill in all fields", "error");
    return;
  }

  if (editId) {
    // Update existing student
    students = students.map(s =>
      s.id === editId ? { ...s, name, roll, course } : s
    );
    showToast("Student updated successfully", "info");
  } else {
    // Prevent duplicate roll numbers
    if (students.some(s => (s.roll || "").toLowerCase() === roll.toLowerCase())) {
      showToast("This roll number already exists", "error");
      return;
    }
    students.push({ id: Date.now(), name, roll, course });
    showToast("Student added successfully", "success");
  }

  saveData();
  resetForm();
  displayStudents();
};

const startEdit = (id) => {
  const student = students.find(s => s.id === id);
  if (!student) return;

  editId = id;
  nameInput.value = student.name;
  rollInput.value = student.roll || "";
  courseInput.value = student.course;

  addBtnText.textContent = "Update Student";
  formTitle.innerHTML = '<i class="fa-solid fa-pen-to-square"></i> Edit Student';
  cancelBtn.classList.remove("hidden");

  window.scrollTo({ top: 0, behavior: "smooth" });
  nameInput.focus();
};

const deleteStudent = (id) => {
  if (!confirm("Are you sure you want to delete this student?")) return;

  students = students.filter(s => s.id !== id);
  saveData();
  if (editId === id) resetForm();
  displayStudents();
  showToast("Student deleted", "error");
};

// ---------- Dark mode ----------
const applyTheme = (isDark) => {
  document.body.classList.toggle("dark", isDark);
  themeBtn.innerHTML = isDark
    ? '<i class="fa-solid fa-sun"></i>'
    : '<i class="fa-solid fa-moon"></i>';
};

themeBtn.addEventListener("click", () => {
  const isDark = !document.body.classList.contains("dark");
  applyTheme(isDark);
  localStorage.setItem("darkMode", isDark);
});

// ---------- Events ----------
addBtn.addEventListener("click", saveStudent);
cancelBtn.addEventListener("click", resetForm);
searchInput.addEventListener("input", displayStudents);
sortSelect.addEventListener("change", displayStudents);

// Press Enter inside any input to save
[nameInput, rollInput, courseInput].forEach(input => {
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") saveStudent();
  });
});

// Handle Edit and Delete clicks on cards
list.addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;

  const id = Number(btn.dataset.id);
  if (btn.dataset.action === "edit") startEdit(id);
  if (btn.dataset.action === "delete") deleteStudent(id);
});

// ---------- Start ----------
applyTheme(localStorage.getItem("darkMode") === "true");
displayStudents();