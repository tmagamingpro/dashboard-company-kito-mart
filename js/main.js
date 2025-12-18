// LOAD PAGE
async function loadPage(page) {
    const container = document.getElementById("content-loader");
    const html = await fetch("pages/" + page).then(res => res.text());
    container.innerHTML = html;

    const tableKey = page.replace(".html", "");
    renderTable(tableKey);
    updateDashboard();
    // attach import UI to this page (if table present)
    try { attachImportUI(container, tableKey); } catch (e) { /* noop */ }
}

// SIDEBAR CLICK
document.querySelectorAll(".nav-item").forEach(item => {
    item.onclick = function () {
        document.querySelectorAll(".nav-item").forEach(n => n.classList.remove("active"));
        this.classList.add("active");

        const page = this.getAttribute("data-page");
        loadPage(page);
    };
});

// DEFAULT PAGE
loadPage("dashboard.html");

// chart instances (kept here so we can destroy/recreate when data changes)
let chartBar = null;
let chartPie = null;

// --- Import UI / parsing ---
function attachImportUI(container, currentTableKey) {
    if (!container) return;
    const header = container.querySelector('.table-header');
    if (!header) return;
    if (header.querySelector('.import-btn')) return; // already attached

    const btn = document.createElement('button');
    btn.className = 'btn btn-primary import-btn';
    btn.style.marginLeft = '10px';
    btn.textContent = 'Import Data';
    btn.onclick = () => openImportModal(currentTableKey);

    header.appendChild(btn);
}

function openImportModal(preselectedTable = '') {
    const modal = document.getElementById('modal');
    const modalContent = document.getElementById('modalContent');

    const tableOptions = ['penjualan','detailPenjualan','produk','karyawan','supplier','stokMasuk', 'kategori'];

    let selectOptions = tableOptions.map(t => `<option value="${t}" ${t===preselectedTable? 'selected':''}>${t}</option>`).join('');

    modalContent.innerHTML = `
        <h3>Import Data (CSV or JSON)</h3>
        <div class="form-group">
            <label>Target Table</label>
            <select id="importTable">${selectOptions}</select>
        </div>
        <div class="form-group">
            <label>Format</label>
            <select id="importFormat"><option value="csv">CSV</option><option value="json">JSON</option></select>
        </div>
        <div class="form-group">
            <label>CSV Delimiter (only for CSV)</label>
            <input id="importDelimiter" value="," />
        </div>
        <div class="form-group">
            <label>Mode</label>
            <select id="importMode"><option value="append">Append</option><option value="overwrite">Overwrite</option></select>
        </div>
        <div class="form-group">
            <label>Paste your data below</label>
            <textarea id="importDataArea" style="width:100%;height:260px" placeholder='For CSV: first row as headers\nFor JSON: use an array of objects'></textarea>
        </div>
        <div class="form-actions">
            <button class="btn btn-primary" onclick="closeModal()">Batal</button>
            <button class="btn btn-success" onclick="importDataFromModal()">Import</button>
        </div>
    `;

    modal.classList.add('active');
}

function parseCSV(text, delimiter=',') {
    const lines = text.split(/\r?\n/).filter(l => l.trim() !== '');
    if (lines.length === 0) return [];
    const headers = lines[0].split(delimiter).map(h => h.trim());
    const rows = lines.slice(1).map(line => {
        const cols = line.split(delimiter).map(c => c.trim());
        const obj = {};
        headers.forEach((h, idx) => { obj[h] = cols[idx] !== undefined ? cols[idx] : ''; });
        return obj;
    });
    return rows;
}

function importDataFromModal() {
    const table = document.getElementById('importTable').value;
    const format = document.getElementById('importFormat').value;
    const delimiter = document.getElementById('importDelimiter').value || ',';
    const mode = document.getElementById('importMode').value;
    const raw = document.getElementById('importDataArea').value.trim();

    if (!raw) { alert('Masukkan data terlebih dahulu.'); return; }

    let parsed = [];

    try {
        if (format === 'json') {
            parsed = JSON.parse(raw);
            if (!Array.isArray(parsed)) throw new Error('JSON harus berupa array objek');
        } else {
            parsed = parseCSV(raw, delimiter);
        }
    } catch (e) {
        alert('Gagal parsing data: ' + e.message);
        return;
    }

    if (!data[table]) {
        alert('Tabel target tidak ditemukan: ' + table);
        return;
    }

    if (mode === 'overwrite') {
        data[table] = [];
    }

    const nextId = (arr) => (arr.length ? Math.max(...arr.map(i => parseInt(i.id || 0))) + 1 : 1);

    parsed.forEach(item => {
        const obj = { ...item };
        if (!('id' in obj) || obj.id === '' || obj.id === null) {
            obj.id = nextId(data[table]);
        }
        Object.keys(obj).forEach(k => { if (obj[k] !== null && obj[k] !== undefined) obj[k] = String(obj[k]); });

        data[table].push(obj);
    });

    renderTable(table);
    updateDashboard();
    closeModal();
    alert('Import sukses: ' + parsed.length + ' baris dimasukkan ke ' + table);
}

window.importDataFromModal = importDataFromModal;

let currentEditId = null;
let currentTable = null;

function openModal(table, editId = null) {
    currentTable = table;
    currentEditId = editId;

    const modal = document.getElementById("modal");
    const modalContent = document.getElementById("modalContent");

    const isEdit = editId !== null;
    const editData = isEdit ? data[table].find(i => i.id === editId) : {};

    let formHTML = "";

    if (table === "penjualan") {
        formHTML = `
            <h3>${isEdit ? 'Edit' : 'Tambah'} Penjualan</h3>
            <div class="form-group">
                <label>Tanggal</label>
                <input type="date" id="tanggal" value="${editData.tanggal || ''}">
            </div>
            <div class="form-group">
                <label>Total</label>
                <input type="number" id="total" value="${editData.total || ''}">
            </div>
        `;
    }

    if (table === "karyawan") {
        formHTML = `
            <h3>${isEdit ? 'Edit' : 'Tambah'} Karyawan</h3>
            <div class="form-group">
                <label>Nama</label>
                <input type="text" id="nama" value="${editData.nama || ''}">
            </div>
            <div class="form-group">
                <label>Password</label>
                <input type="password" id="password" value="${editData.password || ''}">
            </div>
            <div class="form-group">
                <label>Alamat</label>
                <textarea id="alamat">${editData.alamat || ''}</textarea>
            </div>
        `;
    }

    if (table === "detailPenjualan") {
        formHTML = `
            <h3>${isEdit ? 'Edit' : 'Tambah'} Detail Penjualan</h3>
            <div class="form-group">
                <label>ID Produk</label>
                <input type="text" id="produkID" value="${editData.produkID || ''}">
            </div>
            <div class="form-group">
                <label>ID Penjualan</label>
                <input type="text" id="penjualanID" value="${editData.penjualanID || ''}">
            </div>
            <div class="form-group">
                <label>Quantity</label>
                <input type="number" id="quantity" value="${editData.quantity || ''}">
            </div>
            <div class="form-group">
                <label>Subtotal</label>
                <input type="number" id="subtotal" value="${editData.subtotal || ''}">
            </div>
        `;
    }

    if (table === "produk") {
        formHTML = `
            <h3>${isEdit ? 'Edit' : 'Tambah'} Produk</h3>
            <div class="form-group">
                <label>Nama Produk</label>
                <input type="text" id="namaProduk" value="${editData.namaProduk || ''}">
            </div>
            <div class="form-group">
                <label>Stok</label>
                <input type="number" id="stok" value="${editData.stok || ''}">
            </div>
            <div class="form-group">
                <label>Harga</label>
                <input type="number" id="harga" value="${editData.harga || ''}">
            </div>
            <div class="form-group">
                <label>Kategori</label>
                <input type="text" id="kategori" value="${editData.kategori || ''}">
            </div>
        `;
    }

    if (table === "supplier") {
        formHTML = `
            <h3>${isEdit ? 'Edit' : 'Tambah'} Supplier</h3>
            <div class="form-group">
                <label>Nama Supplier</label>
                <input type="text" id="namaSupplier" value="${editData.namaSupplier || ''}">
            </div>
            <div class="form-group">
                <label>Kontak</label>
                <input type="text" id="kontak" value="${editData.kontak || ''}">
            </div>
        `;
    }

    if (table === "stokMasuk") {
        formHTML = `
            <h3>${isEdit ? 'Edit' : 'Tambah'} Stok Masuk</h3>
            <div class="form-group">
                <label>ID Produk</label>
                <input type="text" id="produkID" value="${editData.produkID || ''}">
            </div>
            <div class="form-group">
                <label>ID Supplier</label>
                <input type="text" id="supplierID" value="${editData.supplierID || ''}">
            </div>
            <div class="form-group">
                <label>Jumlah</label>
                <input type="number" id="jumlah" value="${editData.jumlah || ''}">
            </div>
            <div class="form-group">
                <label>Tanggal</label>
                <input type="date" id="tanggal" value="${editData.tanggal || ''}">
            </div>
        `;
    }

    if (table === "kategori") {
        formHTML = `
            <h3>${isEdit ? 'Edit' : 'Tambah'} Kategori</h3>
            <div class="form-group">
                <label>ID</label>
                <input type="number" id="id" value="${editData.id || ''}">
            </div>
            <div class="form-group">
                <label>Nama Kategori</label>
                <input type="text" id="namaKategori" value="${editData.namaKategori || ''}">
            </div>
            <div class="form-actions">
                <button class="btn btn-primary" onclick="closeModal()">Batal</button>
                <button class="btn btn-success" onclick="saveData()">${isEdit ? 'Update' : 'Simpan'}</button>
            </div>
        `;
    }

    formHTML += `
        <div class="form-actions">
            <button class="btn btn-primary" onclick="closeModal()">Batal</button>
            <button class="btn btn-success" onclick="saveData()">${isEdit ? 'Update' : 'Simpan'}</button>
        </div>
    `;

    modalContent.innerHTML = formHTML;
    modal.classList.add("active");
}

function closeModal() {
    document.getElementById("modal").classList.remove("active");
    currentEditId = null;
    currentTable = null;
}

function saveData() {
    const formData = {};
    const inputs = document.querySelectorAll(
        "#modalContent input, #modalContent textarea, #modalContent select"
    );

    inputs.forEach(input => {
        formData[input.id] = input.value;
    });

    if (currentEditId !== null) {
        const index = data[currentTable].findIndex(item => String(item.id) === String(currentEditId));
        data[currentTable][index] = { ...data[currentTable][index], ...formData };
    } else {
        const prefix = currentTable.toUpperCase().slice(0,3); // SUP, PRD, PEN, dst
        const number = (data[currentTable].length + 1).toString().padStart(3, '0'); // 001, 002, 010
        const newId = `${prefix}${number}`;
        data[currentTable].push({ id: newId, ...formData });
    }

    renderTable(currentTable);
    updateDashboard();
    closeModal();
}

function deleteData(table, id) {
    if (confirm("Yakin ingin menghapus data ini?")) {
        data[table] = data[table].filter(item => String(item.id) !== String(id));
        renderTable(table);
        updateDashboard();
    }
}

function getSummaryCounts() {
    return {
        penjualan: data.penjualan.length,
        karyawan: data.karyawan.length,
        produk: data.produk.length,
        supplier: data.supplier.length,
        detailPenjualan: data.detailPenjualan.length,
        stokMasuk: data.stokMasuk.length,
        kategori: data.kategori.length
    };
}

function renderBarChart() {
    const canvas = document.getElementById("chartPenjualan");
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    const summary = getSummaryCounts();

    // destroy previous chart instance if exists
    if (chartBar) {
        try { chartBar.destroy(); } catch (e) { /* noop */ }
        chartBar = null;
    }

    chartBar = new Chart(ctx, {
        type: "bar",
        data: {
            labels: ["Penjualan", "Karyawan", "Produk", "Supplier", "Detail Penjualan", "Stok Masuk", "Kategori"],
            datasets: [{
                label: "Jumlah Data",
                data: [
                    summary.penjualan,
                    summary.karyawan,
                    summary.produk,
                    summary.supplier,
                    summary.detailPenjualan,
                    summary.stokMasuk,
                    summary.kategori
                ],
                backgroundColor: "rgba(52, 152, 219, 0.7)",
                borderColor: "rgba(41, 128, 185, 1)",
                borderWidth: 1
            }]
        },
        options: {
            responsive: false,
            scales: {
                y: { beginAtZero: true }
            }
        }
    });
}

function renderPieChart() {
    const canvas = document.getElementById("pieProduk");
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    const summary = getSummaryCounts();

    // destroy previous chart instance if exists
    if (chartPie) {
        try { chartPie.destroy(); } catch (e) { /* noop */ }
        chartPie = null;
    }

    chartPie = new Chart(ctx, {
        type: "pie",
        data: {
            labels: ["Penjualan", "Karyawan", "Produk", "Supplier", "Detail Penjualan", "Stok Masuk", "Kategori"],
            datasets: [{
                data: [
                    summary.penjualan,
                    summary.karyawan,
                    summary.produk,
                    summary.supplier,
                    summary.detailPenjualan,
                    summary.stokMasuk,
                    summary.kategori
                ],
                backgroundColor: [
                    "rgba(52, 152, 219, 0.8)",
                    "rgba(46, 204, 113, 0.8)",
                    "rgba(241, 196, 15, 0.8)",
                    "rgba(231, 76, 60, 0.8)",
                    "rgba(155, 89, 182, 0.8)",
                    "rgba(236, 112, 161, 0.8)",
                    "rgba(230, 126, 34, 0.8)"
                ]
            }]
        },
        options: {
            responsive: false,
        }
    });
}

window.onload = () => {
    renderBarChart();
    renderPieChart();
};

window.addEventListener("DOMContentLoaded", () => {
    updateDashboard();
});


