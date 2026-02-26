let API = '';
let selectedFile = null;
let outputBlob = null;
let batchFiles = [];

async function init() {
  // サーバーからAPI URLを取得
  const config = await fetch('/config').then(r => r.json());
  API = config.api_url;

  // モデル一覧取得
  const models = await fetch(`${API}/models`).then(r => r.json());
  const sel = document.getElementById('model-select');
  models.forEach(m => {
    const opt = document.createElement('option');
    opt.value = m;
    opt.textContent = m;
    if (m === 'birefnet-general') opt.selected = true;
    sel.appendChild(opt);
  });
}

// --- 共通設定 ---
const alphaToggle = document.getElementById('alpha-toggle');
const alphaOptions = document.getElementById('alpha-options');

alphaToggle.addEventListener('change', () => {
  alphaOptions.classList.toggle('visible', alphaToggle.checked);
});

['alpha-fg', 'alpha-bg', 'alpha-erode'].forEach(id => {
  document.getElementById(id).addEventListener('input', e => {
    document.getElementById(`${id}-val`).textContent = e.target.value;
  });
});

function buildForm() {
  const form = new FormData();
  form.append('model', document.getElementById('model-select').value);
  form.append('alpha_matting', alphaToggle.checked);
  form.append('alpha_matting_fg', document.getElementById('alpha-fg').value);
  form.append('alpha_matting_bg', document.getElementById('alpha-bg').value);
  form.append('alpha_matting_erode', document.getElementById('alpha-erode').value);
  form.append('only_mask', document.getElementById('only-mask').checked);
  return form;
}

// --- タブ切り替え ---
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById(`tab-${btn.dataset.tab}`).classList.add('active');
  });
});

// --- 単体処理 ---
const uploadArea = document.getElementById('upload-area');
const fileInput = document.getElementById('file-input');
const runBtn = document.getElementById('run-btn');

uploadArea.addEventListener('click', () => fileInput.click());
uploadArea.addEventListener('dragover', e => { e.preventDefault(); uploadArea.classList.add('dragover'); });
uploadArea.addEventListener('dragleave', () => uploadArea.classList.remove('dragover'));
uploadArea.addEventListener('drop', e => {
  e.preventDefault();
  uploadArea.classList.remove('dragover');
  if (e.dataTransfer.files[0]) setFile(e.dataTransfer.files[0]);
});
fileInput.addEventListener('change', () => { if (fileInput.files[0]) setFile(fileInput.files[0]); });

function setFile(file) {
  selectedFile = file;
  outputBlob = null;
  document.getElementById('filename').textContent = file.name;
  document.getElementById('before-img').src = URL.createObjectURL(file);
  document.getElementById('after-img').src = '';
  document.getElementById('preview').classList.add('visible');
  document.getElementById('download-btn').classList.remove('visible');
  runBtn.disabled = false;
}

runBtn.addEventListener('click', async () => {
  if (!selectedFile) return;
  const status = document.getElementById('status');
  status.className = 'status';
  status.textContent = '処理中...';
  runBtn.disabled = true;

  const form = buildForm();
  form.append('file', selectedFile);

  try {
    const res = await fetch(`${API}/remove-bg`, { method: 'POST', body: form });
    if (!res.ok) throw new Error(`サーバーエラー: ${res.status}`);
    outputBlob = await res.blob();
    document.getElementById('after-img').src = URL.createObjectURL(outputBlob);
    document.getElementById('download-btn').classList.add('visible');
    status.className = 'status success';
    status.textContent = '完了';
  } catch (e) {
    status.className = 'status error';
    status.textContent = `エラー: ${e.message}`;
  } finally {
    runBtn.disabled = false;
  }
});

document.getElementById('download-btn').addEventListener('click', () => {
  if (!outputBlob) return;
  const a = document.createElement('a');
  a.href = URL.createObjectURL(outputBlob);
  a.download = selectedFile.name.replace(/\.[^.]+$/, '') + '_rembg.png';
  a.click();
});

// --- 一括処理 ---
const batchUploadArea = document.getElementById('batch-upload-area');
const batchFileInput = document.getElementById('batch-file-input');
const batchRunBtn = document.getElementById('batch-run-btn');

batchUploadArea.addEventListener('click', () => batchFileInput.click());
batchUploadArea.addEventListener('dragover', e => { e.preventDefault(); batchUploadArea.classList.add('dragover'); });
batchUploadArea.addEventListener('dragleave', () => batchUploadArea.classList.remove('dragover'));
batchUploadArea.addEventListener('drop', e => {
  e.preventDefault();
  batchUploadArea.classList.remove('dragover');
  setBatchFiles(Array.from(e.dataTransfer.files).filter(f => f.type.startsWith('image/')));
});
batchFileInput.addEventListener('change', () => setBatchFiles(Array.from(batchFileInput.files)));

function setBatchFiles(files) {
  batchFiles = files;
  document.getElementById('batch-filename').textContent = `${files.length} ファイル選択中`;
  const ul = document.getElementById('file-list-ul');
  ul.innerHTML = '';
  files.forEach(f => {
    const li = document.createElement('li');
    li.innerHTML = `<span>${f.name}</span><span class="badge">待機中</span>`;
    ul.appendChild(li);
  });
  document.getElementById('file-list').classList.add('visible');
  batchRunBtn.disabled = files.length === 0;
}

batchRunBtn.addEventListener('click', async () => {
  if (batchFiles.length === 0) return;
  const status = document.getElementById('batch-status');
  status.className = 'status';
  status.textContent = `処理中... (${batchFiles.length} ファイル)`;
  batchRunBtn.disabled = true;

  document.querySelectorAll('#file-list-ul .badge').forEach(b => {
    b.textContent = '処理中';
    b.className = 'badge processing';
  });

  const form = buildForm();
  batchFiles.forEach(f => form.append('files', f));

  try {
    const res = await fetch(`${API}/remove-bg-batch`, { method: 'POST', body: form });
    if (!res.ok) throw new Error(`サーバーエラー: ${res.status}`);

    const blob = await res.blob();
    document.querySelectorAll('#file-list-ul .badge').forEach(b => {
      b.textContent = '完了';
      b.className = 'badge ok';
    });

    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'rembg_output.zip';
    a.click();

    status.className = 'status success';
    status.textContent = `完了 — ${batchFiles.length} ファイルをZIPでダウンロードしました`;
  } catch (e) {
    document.querySelectorAll('#file-list-ul .badge').forEach(b => {
      b.textContent = 'エラー';
      b.className = 'badge err';
    });
    status.className = 'status error';
    status.textContent = `エラー: ${e.message}`;
  } finally {
    batchRunBtn.disabled = false;
  }
});

init();
