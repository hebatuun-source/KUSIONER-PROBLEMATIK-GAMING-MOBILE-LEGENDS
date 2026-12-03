// GANTI URL_DI_SINI dengan URL Web App Google Apps Script setelah deployment.
const SCRIPT_URL ="https://script.google.com/macros/s/AKfycbwI_cif8uUEdS1uIheQSOjGxrBVLP2ajgnfMGiqmsaEaQdJsthS-mx2kflbzwwf6Z4nBA/exec";

const gasItems = [
["Salience", "Apakah Anda terus memikirkan game online setiap harinya?"],
["Salience", "Apakah Anda menghabiskan waktu kosong hanya untuk bermain game online?"],
["Salience", "Apakah Anda merasa ketagihan bermain game online?"],
["Tolerance", "Apakah Anda bermain game online melebihi waktu yang sudah diberikan?"],
["Tolerance", "Apakah waktu Anda untuk bermain game online semakin hari semakin lama?"],
["Tolerance", "Apakah Anda kesulitan berhenti bermain game online?"],
["Mood Modification", "Apakah Anda bermain game online untuk melupakan masalah yang sedang Anda hadapi?"],
["Mood Modification", "Apakah Anda bermain game online untuk menghilangkan stres?"],
["Mood Modification", "Apakah setelah bermain game online, Anda merasa lebih baik dari sebelumnya?"],
["Relapse", "Apakah Anda kesulitan mengurangi waktu untuk bermain game online?"],
["Relapse", "Apakah Anda pernah berhenti bermain game online namun selalu muncul rasa ingin bermain kembali?"],
["Relapse", "Apakah Anda gagal mengurangi waktu bermain game online?"],
["Withdrawal", "Apakah Anda merasa aneh saat tidak bermain game online?"],
["Withdrawal", "Apakah Anda merasa kesal/marah ketika tidak bisa bermain game online?"],
["Withdrawal", "Apakah Anda merasa stres/tertekan ketika tidak bisa bermain game online?"],
["Conflict", "Apakah Anda pernah bertengkar dengan keluarga dan teman saat Anda bermain game online?"],
["Conflict", "Apakah Anda mengabaikan/melupakan keluarga dan teman saat bermain game online?"],
["Conflict", "Apakah Anda sadar tentang banyaknya waktu yang dihabiskan untuk bermain game online?"],
["Problems", "Apakah Anda menjadi kurang tidur karena terlalu banyak bermain game online?"],
["Problems", "Apakah Anda melupakan kegiatan penting lainnya (sekolah, ibadah, belajar, makan) hanya untuk bermain game online?"],
["Problems", "Apakah saat bermain game online terlalu lama, Anda merasakan hal yang buruk?"]
];

const gasContainer = document.getElementById("gas-questions");
gasItems.forEach(([dimension, question], index) => {
  const number = index + 1;
  const card = document.createElement("fieldset");
  card.className = "gas-item";
  const legend = document.createElement("legend");
  legend.className = "gas-top";
  legend.innerHTML = `<span class="gas-num">${number}</span><span class="gas-text">${question}</span>`;
  card.appendChild(legend);
  const choices = document.createElement("div");
  choices.className = "gas-options";
  ["Tidak Pernah", "Jarang", "Kadang-kadang", "Sering", "Selalu"].forEach((label, i) => {
    const id = `gas-${number}-${i+1}`;
    const wrapper = document.createElement("label");
    wrapper.htmlFor = id;
    wrapper.innerHTML = `<input id="${id}" type="radio" name="gas_${number}" value="${i+1}" required><span>${i+1}</span><br>${label}`;
    choices.appendChild(wrapper);
  });
  card.appendChild(choices);
  gasContainer.appendChild(card);
});

const steps = [...document.querySelectorAll(".step")];
let currentStep = 0;
function showStep(index) {
  currentStep = index;
  steps.forEach((step, i) => step.classList.toggle("active", i === index));
  document.getElementById("step-label").textContent = `Tahap ${index+1} dari ${steps.length}`;
  const pct = Math.round(((index+1)/steps.length)*100);
  document.getElementById("progress-percent").textContent = `${pct}%`;
  document.getElementById("progress-bar").style.width = `${pct}%`;
  window.scrollTo({top: 0, behavior: "smooth"});
}
function validateStep(index) {
  const section = steps[index];
  const required = [...section.querySelectorAll("[required]")].filter(el => el.type !== "radio" && el.type !== "checkbox");
  for (const el of required) {
    if (!el.checkValidity()) { el.reportValidity(); el.focus(); return false; }
  }
  const radioNames = [...new Set([...section.querySelectorAll('input[type="radio"][required]')].map(x => x.name))];
  for (const name of radioNames) {
    if (!section.querySelector(`input[name="${name}"]:checked`)) {
      const first = section.querySelector(`input[name="${name}"]`);
      first.focus(); alert("Mohon lengkapi pertanyaan yang wajib dijawab."); return false;
    }
  }
  if (index === 0 && document.querySelector('input[name="consent"]:checked')?.value !== "setuju") {
    alert("Partisipasi hanya dapat dilanjutkan jika Anda menyatakan SETUJU."); return false;
  }
  if (index === 3 && !document.getElementById("final-confirm").checked) {
    alert("Mohon centang pernyataan konfirmasi sebelum mengirim jawaban.");
    document.getElementById("final-confirm").focus();
    return false;
  }
  if (index === 1) {
    const age = Number(document.getElementById("age").value);
    const eligible = document.querySelector('input[name="wni"]:checked')?.value === "Ya"
      && age >= 18 && age <= 25
      && document.querySelector('input[name="active_ml"]:checked')?.value === "Ya"
      && document.querySelector('input[name="indonesian"]:checked')?.value === "Ya"
      && document.querySelector('input[name="color_vision"]:checked')?.value === "Tidak";
    if (!eligible) {
      const msg = document.getElementById("screening-message");
      msg.hidden = false;
      msg.textContent = "Berdasarkan jawaban penyaringan, Anda belum memenuhi seluruh kriteria partisipan penelitian ini. Sesuai prosedur instrumen, pengisian tidak dapat dilanjutkan. Terima kasih atas kesediaan Anda.";
      alert(msg.textContent);
      return false;
    }
    document.getElementById("screening-message").hidden = true;
  }
  return true;
}
document.querySelectorAll(".next").forEach(btn => btn.addEventListener("click", () => {
  if (validateStep(currentStep)) showStep(Math.min(currentStep+1, steps.length-1));
}));
document.querySelectorAll(".back").forEach(btn => btn.addEventListener("click", () => showStep(Math.max(0,currentStep-1))));

function collectData() {
  const form = document.getElementById("survey-form");
  const fd = new FormData(form);
  const data = {};
  for (const [key, value] of fd.entries()) {
    if (key === "modes") { (data.modes ||= []).push(value); }
    else data[key] = value;
  }
  data.gas21 = gasItems.map((item, i) => ({
    number: i+1, dimension: item[0], statement: item[1],
    score: Number(fd.get(`gas_${i+1}`))
  }));
  data.submittedAtClient = new Date().toISOString();
  data.project = "Problematic Gaming Mobile Legends dan Kontrol Inhibisi";
  return data;
}

document.getElementById("survey-form").addEventListener("submit", async event => {
  event.preventDefault();
  if (!validateStep(3)) return;
  const status = document.getElementById("submit-status");
  const button = document.getElementById("submit-btn");
  if (!SCRIPT_URL || SCRIPT_URL === "URL_DI_SINI") {
    status.textContent = "Website belum dihubungkan ke Google Sheets. Peneliti perlu memasang URL Apps Script terlebih dahulu.";
    status.style.color = "#a34b12";
    return;
  }
  button.disabled = true;
  button.textContent = "Mengirim...";
  status.textContent = "";
  try {
    // text/plain + no-cors menghindari preflight CORS pada endpoint Apps Script.
    // Respons browser bersifat opaque; pesan ini berarti permintaan telah dikirim,
    // bukan bukti bahwa baris sudah terlihat di spreadsheet.
    await fetch(SCRIPT_URL, {
      method: "POST", mode: "no-cors",
      headers: {"Content-Type": "text/plain;charset=utf-8"},
      body: JSON.stringify(collectData())
    });
    document.getElementById("survey-form").innerHTML =
      `<div class="notice"><h2>Terima kasih!</h2><p>Permintaan pengiriman jawaban telah dilakukan. Silakan ikuti instruksi peneliti untuk menyelesaikan Stroop Task dan pastikan hasilnya tercatat sesuai prosedur.</p><p>Jika peneliti meminta, konfirmasikan bahwa jawaban sudah masuk ke Google Sheets.</p></div>`;
    window.scrollTo({top:0,behavior:"smooth"});
  } catch (error) {
    status.textContent = "Pengiriman gagal. Periksa koneksi internet atau hubungi peneliti.";
    status.style.color = "#b42318";
    button.disabled = false;
    button.textContent = "Coba kirim lagi";
  }
});
