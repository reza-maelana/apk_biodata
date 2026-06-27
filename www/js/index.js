// ─── STATE ───
let data = JSON.parse(localStorage.getItem('biodata') || '[]');
let deleteTarget = null;

// ─── PAGE SWITCH ───
function showPage(name) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.bnav-btn').forEach(b => {
    b.classList.remove('active');
    b.querySelector('.icon-wrap').style.background = '';
  });
  document.getElementById('page-' + name).classList.add('active');
  document.getElementById('bnav-' + name).classList.add('active');
  document.getElementById('top-title').textContent =
    name === 'form' ? 'Form Biodata' : 'Daftar Siswa';
  document.getElementById('scroll-area').scrollTop = 0;
  if (name === 'list') renderCards();
}

// ─── VALIDASI ───
function clearErrors() {
  document.querySelectorAll('.err-msg').forEach(e => e.classList.remove('show'));
  document.querySelectorAll('input, select, textarea').forEach(i => i.classList.remove('error'));
}

function setErr(errId, inputId) {
  document.getElementById(errId).classList.add('show');
  document.getElementById(inputId).classList.add('error');
}

function validate() {
  clearErrors();
  const nama   = document.getElementById('inp-nama').value.trim();
  const nis    = document.getElementById('inp-nis').value.trim();
  const hp     = document.getElementById('inp-hp').value.trim();
  const kelas  = document.getElementById('inp-kelas').value;
  const alamat = document.getElementById('inp-alamat').value.trim();
  let ok = true;
  if (!nama)                   { setErr('err-nama',   'inp-nama');   ok = false; }
  if (!/^\d{9,}$/.test(nis))  { setErr('err-nis',    'inp-nis');    ok = false; }
  if (!/^\d{1,15}$/.test(hp)) { setErr('err-hp',     'inp-hp');     ok = false; }
  if (!kelas)                  { setErr('err-kelas',  'inp-kelas');  ok = false; }
  if (!alamat)                 { setErr('err-alamat', 'inp-alamat'); ok = false; }
  return ok;
}

// ─── SIMPAN KE LOCALSTORAGE ───
function save() {
  localStorage.setItem('biodata', JSON.stringify(data));
}

// ─── TAMBAH / UPDATE DATA ───
function submitForm() {
  if (!validate()) { showToast('Ada input tidak valid!', 'error'); return; }

  const editId = document.getElementById('edit-id').value;
  const entry = {
    id:     editId || Date.now().toString(),
    nama:   document.getElementById('inp-nama').value.trim(),
    nis:    document.getElementById('inp-nis').value.trim(),
    hp:     document.getElementById('inp-hp').value.trim(),
    kelas:  document.getElementById('inp-kelas').value,
    alamat: document.getElementById('inp-alamat').value.trim(),
  };

  if (editId) {
    const i = data.findIndex(d => d.id === editId);
    if (i !== -1) data[i] = entry;
    showToast('✏️ Data diperbarui!', 'success');
  } else {
    data.push(entry);
    showToast('✅ Data ditambahkan!', 'success');
  }

  save();
  resetForm();
  setTimeout(() => showPage('list'), 500);
}

// ─── RESET FORM ───
function resetForm() {
  ['inp-nama', 'inp-nis', 'inp-hp', 'inp-alamat'].forEach(id => {
    document.getElementById(id).value = '';
  });
  document.getElementById('inp-kelas').value = '';
  document.getElementById('edit-id').value   = '';
  document.getElementById('form-title').textContent    = 'Tambah Biodata';
  document.getElementById('form-subtitle').textContent = 'Isi data siswa dengan benar.';
  document.getElementById('btn-submit').textContent    = '＋ Simpan Biodata';
  document.getElementById('btn-cancel').style.display  = 'none';
  clearErrors();
}

// ─── EDIT DATA ───
function editData(id) {
  const d = data.find(x => x.id === id);
  if (!d) return;
  document.getElementById('edit-id').value    = d.id;
  document.getElementById('inp-nama').value   = d.nama;
  document.getElementById('inp-nis').value    = d.nis;
  document.getElementById('inp-hp').value     = d.hp;
  document.getElementById('inp-kelas').value  = d.kelas;
  document.getElementById('inp-alamat').value = d.alamat;
  document.getElementById('form-title').textContent    = 'Edit Biodata';
  document.getElementById('form-subtitle').textContent = 'Perbarui data siswa.';
  document.getElementById('btn-submit').textContent    = '✓ Update Biodata';
  document.getElementById('btn-cancel').style.display  = 'block';
  showPage('form');
}

function cancelEdit() { resetForm(); }

// ─── HAPUS DATA ───
function deleteData(id) {
  deleteTarget = id;
  const d = data.find(x => x.id === id);
  document.getElementById('modal-name').textContent = d ? d.nama : '';
  document.getElementById('modal-del').classList.add('open');
}

function confirmDelete() {
  data = data.filter(x => x.id !== deleteTarget);
  save();
  closeModal();
  renderCards();
  showToast('🗑️ Data dihapus.', 'success');
}

function closeModal() {
  document.getElementById('modal-del').classList.remove('open');
  deleteTarget = null;
}

function handleOverlayClick(e) {
  if (e.target === document.getElementById('modal-del')) closeModal();
}

// ─── RENDER KARTU SISWA ───
function renderCards() {
  const q = (document.getElementById('search-input').value || '').toLowerCase();
  const filtered = data.filter(d =>
    d.nama.toLowerCase().includes(q) ||
    d.nis.includes(q) ||
    d.kelas.toLowerCase().includes(q)
  );

  const badge = document.getElementById('count-badge');
  badge.textContent = filtered.length !== data.length
    ? `${data.length} siswa · ${filtered.length} hasil`
    : `${data.length} siswa terdaftar`;

  const area = document.getElementById('cards-area');

  if (data.length === 0) {
    area.innerHTML = `
      <div class="empty">
        <div class="e-icon">📂</div>
        <h3>Belum ada data</h3>
        <p>Tap "Tambah" untuk input biodata pertama.</p>
      </div>`;
    return;
  }

  if (filtered.length === 0) {
    area.innerHTML = `
      <div class="empty">
        <div class="e-icon">🔍</div>
        <h3>Tidak ditemukan</h3>
        <p>Coba kata kunci lain.</p>
      </div>`;
    return;
  }

  area.innerHTML = filtered.map((d, i) => `
    <div class="stu-card">
      <div class="card-top">
        <div class="card-name">${i + 1}. ${esc(d.nama)}</div>
        <span class="card-kelas">${esc(d.kelas)}</span>
      </div>
      <div class="card-fields">
        <div class="card-field">
          <label>NIS</label>
          <div class="val">${esc(d.nis)}</div>
        </div>
        <div class="card-field">
          <label>No. HP</label>
          <div class="val">+${esc(d.hp)}</div>
        </div>
        <div class="card-field full">
          <label>Alamat</label>
          <div class="val">${esc(d.alamat)}</div>
        </div>
      </div>
      <div class="card-actions">
        <button class="act-btn act-edit" onclick="editData('${d.id}')">✏️ Edit</button>
        <button class="act-btn act-del"  onclick="deleteData('${d.id}')">🗑️ Hapus</button>
      </div>
    </div>`).join('');
}

// ─── ESCAPE HTML ───
function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ─── TOAST NOTIFIKASI ───
let toastTimer;
function showToast(msg, type = 'success') {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.className = `toast ${type} show`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2800);
}

// ─── INPUT GUARD (hanya angka) ───
document.getElementById('inp-nis').addEventListener('input', function () {
  this.value = this.value.replace(/\D/g, '');
});
document.getElementById('inp-hp').addEventListener('input', function () {
  this.value = this.value.replace(/\D/g, '').slice(0, 15);
});