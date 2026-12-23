const $ = (id) => document.getElementById(id);
const filters = $("filters");
const editForm = $("edit-form");
const dateFormat = new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short" });

let items = []; // salinan data dari server
let editingId = null; // id feedback yang sedang diedit

// ---------- Tampilan ----------

function renderSummary() {
  const open = items.filter((item) => item.status === "open").length;
  const sum = items.reduce((total, item) => total + item.rating, 0);
  $("stat-total").textContent = items.length;
  $("stat-open").textContent = open;
  $("stat-resolved").textContent = items.length - open;
  $("stat-average").textContent = items.length
    ? (sum / items.length).toLocaleString("id-ID", { minimumFractionDigits: 1, maximumFractionDigits: 1 })
    : "–";
}

function createCard(item) {
  // Salin kerangka kartu dari <template> di admin.html
  const card = $("feedback-template").content.cloneNode(true).firstElementChild;
  const find = (selector) => card.querySelector(selector);
  const isOpen = item.status === "open";

  // Selalu textContent, bukan innerHTML, agar teks pengguna tidak dijalankan sebagai HTML (XSS).
  find(".event").textContent = item.eventName;
  find(".name").textContent = item.name;
  find(".comment").textContent = item.comment;
  find(".comment").hidden = !item.comment;
  find(".badge").textContent = isOpen ? "Open" : "Resolved";
  find(".badge").classList.add(isOpen ? "badge-open" : "badge-resolved");
  find(".score").textContent = "★".repeat(item.rating) + "☆".repeat(5 - item.rating);
  find(".score").setAttribute("aria-label", `${item.rating} dari 5 bintang`);
  find("time").dateTime = item.createdAt;
  find("time").textContent = dateFormat.format(new Date(item.createdAt));
  find("[data-action=toggle]").textContent = isOpen ? "Tandai resolved" : "Buka kembali";
  card.dataset.id = item.id;
  return card;
}

function renderList() {
  const keyword = filters.elements.query.value.trim().toLowerCase();
  const status = filters.elements.status.value;
  const shown = items
    .filter((item) => !status || item.status === status)
    .filter((item) => `${item.name}\n${item.eventName}`.toLowerCase().includes(keyword))
    .reverse(); // terbaru di atas

  $("list").replaceChildren(...shown.map(createCard));
  $("count").textContent = `Menampilkan ${shown.length} dari ${items.length} feedback`;
  $("empty").hidden = shown.length > 0;
  $("empty-title").textContent = items.length ? "Tidak ada yang cocok" : "Belum ada feedback";
  $("empty-text").textContent = items.length
    ? "Ubah kata kunci atau filter status."
    : "Feedback yang dikirim lewat form akan muncul di sini.";
}

function showMessage(text, isError = false) {
  $("message").textContent = text;
  $("message").className = isError ? "notice notice-error" : "notice";
}

// Ambil data terbaru dari server, lalu gambar ulang halaman.
async function load() {
  items = await api.list();
  renderSummary();
  renderList();
}

// ---------- Aksi ----------

async function toggleStatus(item) {
  const status = item.status === "open" ? "resolved" : "open";
  await api.update(item.id, { status });
  await load();
  showMessage(`Status diubah menjadi ${status}.`);
}

async function removeFeedback(item) {
  if (!confirm(`Hapus feedback dari ${item.name} untuk "${item.eventName}"? Tindakan ini tidak bisa dibatalkan.`)) return;
  await api.remove(item.id);
  await load();
  showMessage("Feedback dihapus.");
}

function openEdit(item) {
  editingId = item.id;
  editForm.elements.eventName.value = item.eventName;
  editForm.elements.rating.value = item.rating;
  editForm.elements.comment.value = item.comment;
  $("edit-error").hidden = true;
  $("edit-dialog").showModal();
}

// Satu listener untuk semua tombol di dalam daftar (event delegation).
$("list").addEventListener("click", async (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const id = button.closest(".feedback").dataset.id;
  const item = items.find((entry) => entry.id === id);
  const { action } = button.dataset;

  if (action === "edit") return openEdit(item);

  button.disabled = true;
  try {
    if (action === "toggle") await toggleStatus(item);
    if (action === "delete") await removeFeedback(item);
  } catch (error) {
    showMessage(`Perubahan gagal disimpan. ${error.message}`, true);
  } finally {
    button.disabled = false;
  }
});

editForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const saveButton = editForm.querySelector("[type=submit]");
  saveButton.disabled = true;
  try {
    await api.update(editingId, {
      eventName: editForm.elements.eventName.value,
      rating: Number(editForm.elements.rating.value),
      comment: editForm.elements.comment.value,
    });
    await load();
    $("edit-dialog").close();
    showMessage("Perubahan disimpan.");
  } catch (error) {
    $("edit-error").textContent = `Gagal disimpan. ${error.message}`;
    $("edit-error").hidden = false;
  } finally {
    saveButton.disabled = false;
  }
});

$("edit-cancel").addEventListener("click", () => $("edit-dialog").close());
filters.addEventListener("input", renderList);
filters.addEventListener("submit", (event) => event.preventDefault());

load().catch((error) => showMessage(`Feedback gagal dimuat. ${error.message}`, true));
