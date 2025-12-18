function renderTable(table) {
    const tbody = document.querySelector(`#table${capitalize(table)} tbody`);
    if (!tbody) return;
    tbody.innerHTML = '';

    data[table].forEach(item => {
        const row = document.createElement('tr');
        let cells = '';

        switch (table) {
            case 'penjualan':
                cells = `
                    <td>${item.id}</td>
                    <td>${item.tanggal}</td>
                    <td>Rp ${parseInt(item.total).toLocaleString()}</td>
                `;
                break;
            case 'karyawan':
                cells = `
                    <td>${item.id}</td>
                    <td>${item.nama}</td>
                    <td>••••••••</td>
                    <td>${item.alamat}</td>
                `;
                break;
            case 'detailPenjualan':
                cells = `
                    <td>${item.id}</td>
                    <td>${item.produkID}</td>
                    <td>${item.penjualanID}</td>
                    <td>${item.quantity}</td>
                    <td>Rp ${parseInt(item.subtotal).toLocaleString()}</td>
                `;
                break;
            case 'produk':
                cells = `
                    <td>${item.id}</td>
                    <td>${item.namaProduk}</td>
                    <td>${item.stok}</td>
                    <td>Rp ${parseInt(item.harga).toLocaleString()}</td>
                    <td>${item.kategori}</td>
                `;
                break;
            case 'supplier':
                cells = `
                    <td>${item.id}</td>
                    <td>${item.namaSupplier}</td>
                    <td>${item.kontak}</td>
                `;
                break;
            case 'stokMasuk':
                cells = `
                    <td>${item.id}</td>
                    <td>${item.produkID}</td>
                    <td>${item.supplierID}</td>
                    <td>${item.jumlah}</td>
                    <td>${item.tanggal}</td>
                `;
                break;
            case 'kategori':
                cells = `
                    <td>${item.id}</td>
                    <td>${item.namaKategori}</td>
                `;
                break;
        }

        cells += `
            <td class="action-buttons">
                <button class="btn btn-primary btn-small" onclick="openModal('${table}', '${item.id}')">Edit</button>
                <button class="btn btn-danger btn-small" onclick="deleteData('${table}', '${item.id}')">Hapus</button>
            </td>
        `;

        row.innerHTML = cells;
        tbody.appendChild(row);
    });
}

function updateDashboard() {
    const get = id => document.getElementById(id);

    if (get('totalPenjualan')) get('totalPenjualan').textContent = data.penjualan.length;
    if (get('totalKaryawan')) get('totalKaryawan').textContent = data.karyawan.length;
    if (get('totalProduk')) get('totalProduk').textContent = data.produk.length;
    if (get('totalSupplier')) get('totalSupplier').textContent = data.supplier.length;
    if (get('totalDetailPenjualan')) get('totalDetailPenjualan').textContent = data.detailPenjualan.length;
    if (get('totalStokMasuk')) get('totalStokMasuk').textContent = data.stokMasuk.length;
    if (get('totalKategori')) get('totalKategori').textContent = data.produk.filter((p, i, arr) => arr.findIndex(x => x.kategori === p.kategori) === i).length;
    // Try to refresh charts if chart functions are available (Chart.js defined in main.js)
    try {
        if (typeof renderBarChart === 'function') renderBarChart();
        if (typeof renderPieChart === 'function') renderPieChart();
    } catch (e) {
        // ignore errors if charts are not ready yet
    }
}
