/* ════════════════════════════════════════
   CertiCheck — Certificate Verification
   app.js  (API Version — connects to Node.js backend)
   BSc CS Project · Sonai College · 2025
   ════════════════════════════════════════ */

/* ─────────────────────────────────────────
   CONFIG — '/api' works on both localhost and Render
   ───────────────────────────────────────── */
const API_BASE = '/api'; // ✅ Relative URL — localhost + Render दोन्हींवर चालेल

/* ─────────────────────────────────────────
   NAVIGATION
   ───────────────────────────────────────── */
function showPage(id) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-tab').forEach(t => t.classList.remove('active'));
  document.getElementById('page-' + id).classList.add('active');

  const tabs = document.querySelectorAll('.nav-tab');
  const map  = { home: 0, verify: 1, admin: 2 };
  tabs[map[id]].classList.add('active');

  if (id === 'admin')  renderCertList();
  if (id === 'home')   updateStats();
}

/* ─────────────────────────────────────────
   STATS (Home Page) — fetched from MongoDB
   ───────────────────────────────────────── */
async function updateStats() {
  try {
    const res  = await fetch(`${API_BASE}/stats`);
    const data = await res.json();
    if (data.success) {
      document.getElementById('statTotal').textContent    = data.data.totalCertificates;
      document.getElementById('statVerified').textContent = data.data.verifyCount;
    }
  } catch (err) {
    console.error('Stats fetch error:', err);
  }
}

/* ─────────────────────────────────────────
   VERIFY CERTIFICATE — calls backend API
   ───────────────────────────────────────── */
async function verifyCert() {
  const id = document.getElementById('verifyInput').value.trim().toUpperCase();
  if (!id) { showToast('Please enter a Certificate ID', 'error'); return; }

  try {
    const res  = await fetch(`${API_BASE}/certificates/verify/${id}`);
    const data = await res.json();
    showResult(data.found ? data.data : null, id);
  } catch (err) {
    showToast('Server error — is the backend running?', 'error');
    console.error(err);
  }
}

/* ─────────────────────────────────────────
   SIMULATE QR SCAN — picks random cert from DB
   ───────────────────────────────────────── */
async function simulateQRScan() {
  try {
    const res  = await fetch(`${API_BASE}/certificates`);
    const data = await res.json();
    if (!data.success || data.count === 0) {
      showToast('No certificates in database', 'error');
      return;
    }
    const certs = data.data;
    const cert  = certs[Math.floor(Math.random() * certs.length)];

    document.getElementById('verifyInput').value = cert.certId;

    const vRes  = await fetch(`${API_BASE}/certificates/verify/${cert.certId}`);
    const vData = await vRes.json();
    showResult(vData.found ? vData.data : null, cert.certId);
    showToast('QR Code scanned: ' + cert.certId, 'success');
  } catch (err) {
    showToast('Server error — is the backend running?', 'error');
    console.error(err);
  }
}

/* ─────────────────────────────────────────
   SHOW RESULT CARD
   ───────────────────────────────────────── */
function showResult(cert, queriedId) {
  const rc = document.getElementById('resultCard');
  const rb = document.getElementById('resultBadge');
  const rt = document.getElementById('resultTitle');
  const cd = document.getElementById('certDetails');

  rc.style.display = 'block';

  if (cert) {
    rc.className   = 'result-card valid';
    rb.className   = 'result-badge badge-valid';
    rb.textContent = '✓ ORIGINAL';
    rt.textContent = 'Certificate is Authentic';

    cd.innerHTML = `
      <div class="cert-field">
        <div class="cert-field-label">Certificate ID</div>
        <div class="cert-field-value" style="color:var(--blue);font-family:var(--mono)">${cert.certId}</div>
      </div>
      <div class="cert-field">
        <div class="cert-field-label">Student Name</div>
        <div class="cert-field-value">${cert.name}</div>
      </div>
      <div class="cert-field">
        <div class="cert-field-label">Course</div>
        <div class="cert-field-value">${cert.course}</div>
      </div>
      <div class="cert-field">
        <div class="cert-field-label">Institute</div>
        <div class="cert-field-value">${cert.institute}</div>
      </div>
      <div class="cert-field">
        <div class="cert-field-label">Year of Passing</div>
        <div class="cert-field-value">${cert.year}</div>
      </div>
      <div class="cert-field">
        <div class="cert-field-label">Grade</div>
        <div class="cert-field-value">${cert.grade}</div>
      </div>
      <div class="cert-field">
        <div class="cert-field-label">Certificate Type</div>
        <div class="cert-field-value">${cert.type}</div>
      </div>
      <div class="cert-field">
        <div class="cert-field-label">Issue Date</div>
        <div class="cert-field-value">${cert.formattedDate || cert.issueDate?.split('T')[0] || 'N/A'}</div>
      </div>
    `;
  } else {
    rc.className   = 'result-card invalid';
    rb.className   = 'result-badge badge-invalid';
    rb.textContent = '✕ NOT FOUND';
    rt.textContent = 'Certificate Not in Database';

    cd.innerHTML = `
      <div style="color:var(--muted);font-size:0.88rem;line-height:1.75;grid-column:1/-1;">
        No record found for ID
        <span style="font-family:var(--mono);color:var(--danger);font-weight:600;">${queriedId}</span>.<br/>
        This certificate may be <strong style="color:var(--danger)">fake or duplicate</strong>.
        Please contact the issuing institute to verify further.
      </div>
    `;
  }

  rc.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

/* ─────────────────────────────────────────
   ADMIN — ADD CERTIFICATE → POST to API
   ───────────────────────────────────────── */
async function addCertificate() {
  const name      = document.getElementById('aName').value.trim();
  const course    = document.getElementById('aCourse').value.trim();
  const institute = document.getElementById('aInstitute').value.trim();
  const year      = document.getElementById('aYear').value.trim();
  const grade     = document.getElementById('aGrade').value.trim();
  const type      = document.getElementById('aType').value;

  if (!name || !course || !institute || !year) {
    showToast('Please fill all required fields (*)', 'error');
    return;
  }

  try {
    const res  = await fetch(`${API_BASE}/certificates`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, course, institute, year, grade, type })
    });

    const data = await res.json();

    if (!data.success) {
      showToast(data.error || 'Failed to add certificate', 'error');
      return;
    }

    const cert = data.data;
    const id   = cert.certId;

    // Generate QR Code
    const qrContainer = document.getElementById('qrcode');
    qrContainer.innerHTML = '';
    document.getElementById('qrPlaceholder').style.display  = 'none';
    document.getElementById('qrIdDisplay').style.display    = 'inline-flex';
    document.getElementById('qrIdDisplay').textContent      = id;
    document.getElementById('btnPrintQR').style.display     = 'flex';

    new QRCode(qrContainer, {
      text: id,
      width: 150, height: 150,
      colorDark:  '#6482AD',
      colorLight: '#ffffff',
      correctLevel: QRCode.CorrectLevel.H
    });

    // Clear form
    ['aName', 'aCourse', 'aInstitute', 'aYear', 'aGrade'].forEach(f => {
      document.getElementById(f).value = '';
    });

    showToast('Certificate added: ' + id, 'success');
    renderCertList();
    updateStats();

  } catch (err) {
    showToast('Server error — is the backend running?', 'error');
    console.error(err);
  }
}

/* ─────────────────────────────────────────
   CERT LIST RENDER — fetches from MongoDB
   ───────────────────────────────────────── */
async function renderCertList() {
  const list = document.getElementById('certList');
  list.innerHTML = '<div style="text-align:center;padding:2rem;color:var(--muted);">Loading...</div>';

  try {
    const res  = await fetch(`${API_BASE}/certificates`);
    const data = await res.json();

    document.getElementById('certCount').textContent =
      data.count + ' entr' + (data.count === 1 ? 'y' : 'ies');

    if (!data.success || data.count === 0) {
      list.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">📄</div>
          <div>No certificates added yet</div>
          <div style="font-size:0.8rem;margin-top:6px;opacity:0.7;">Use the form above to add the first one</div>
        </div>`;
      return;
    }

    list.innerHTML = data.data.map(c => `
      <div class="cert-row">
        <div class="cert-row-id">${c.certId}</div>
        <div>
          <div class="cert-row-name">${c.name}</div>
          <div style="font-size:0.78rem;color:var(--muted);margin-top:2px;">${c.course} · ${c.year}</div>
        </div>
        <div class="cert-row-type">${c.type}</div>
        <div class="cert-row-actions">
          <button class="btn-icon" title="Delete" onclick="deleteCert('${c.certId}')">🗑</button>
        </div>
      </div>
    `).join('');

  } catch (err) {
    list.innerHTML = '<div style="text-align:center;padding:2rem;color:var(--danger);">⚠️ Could not load certificates. Is the backend running?</div>';
    console.error(err);
  }
}

/* ─────────────────────────────────────────
   DELETE CERTIFICATE — calls DELETE API
   ───────────────────────────────────────── */
async function deleteCert(id) {
  if (!confirm('Delete certificate ' + id + '?')) return;

  try {
    const res  = await fetch(`${API_BASE}/certificates/${id}`, { method: 'DELETE' });
    const data = await res.json();

    if (data.success) {
      showToast('Deleted ' + id, 'error');
      renderCertList();
      updateStats();
    } else {
      showToast(data.message || 'Delete failed', 'error');
    }
  } catch (err) {
    showToast('Server error', 'error');
    console.error(err);
  }
}

/* ─────────────────────────────────────────
   TOAST NOTIFICATION
   ───────────────────────────────────────── */
let toastTimer;

function showToast(msg, type = 'success') {
  const t     = document.getElementById('toast');
  t.textContent = (type === 'success' ? '✓ ' : '✕ ') + msg;
  t.className   = 'toast ' + type + ' show';
  clearTimeout(toastTimer);
  toastTimer    = setTimeout(() => t.classList.remove('show'), 3000);
}

/* ─────────────────────────────────────────
   INIT — Load stats on first render
   ───────────────────────────────────────── */
updateStats();