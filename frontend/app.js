const SAMPLE_CSV_CONTENT = `timestamp,latency_ms,cpu_pct,memory_mb,requests_per_sec
2026-12-05T10:00:00Z,45.2,24.1,1040,148
2026-12-05T10:01:00Z,47.8,25.3,1045,152
2026-12-05T10:02:00Z,44.1,23.8,1042,145
2026-12-05T10:03:00Z,49.0,26.0,1050,156
2026-12-05T10:04:00Z,46.5,24.7,1048,150
2026-12-05T10:05:00Z,51.2,27.4,1058,162
2026-12-05T10:06:00Z,48.3,25.9,1055,158
2026-12-05T10:07:00Z,,26.2,1060,154
2026-12-05T10:08:00Z,46.9,25.1,1054,149
2026-12-05T10:09:00Z,50.4,28.0,1064,165
2026-12-05T10:10:00Z,485.6,29.5,1072,160
2026-12-05T10:11:00Z,52.1,27.8,1068,161
2026-12-05T10:12:00Z,47.4,25.5,1062,153
2026-12-05T10:13:00Z,45.8,24.9,1059,147
2026-12-05T10:14:00Z,53.0,96.4,1090,170
2026-12-05T10:15:00Z,49.6,28.1,1074,163
2026-12-05T10:16:00Z,46.2,25.0,1065,151
2026-12-05T10:17:00Z,48.9,26.4,1069,157
2026-12-05T10:18:00Z,47.1,,1066,155
2026-12-05T10:19:00Z,50.8,27.2,1071,164
2026-12-05T10:20:00Z,46.0,24.6,1063,149
2026-12-05T10:21:00Z,390.2,31.0,2480,168
2026-12-05T10:22:00Z,51.7,27.9,1082,166
2026-12-05T10:23:00Z,48.0,25.8,1076,159
2026-12-05T10:24:00Z,45.5,24.4,1070,146
2026-12-05T10:25:00Z,49.3,26.7,1075,160
2026-12-05T10:26:00Z,54.6,32.5,1088,640
2026-12-05T10:27:00Z,47.9,26.1,1078,158
2026-12-05T10:28:00Z,46.4,25.2,1073,152
2026-12-05T10:29:00Z,48.1,25.7,1074,155`;

const SAMPLE_LOG_CONTENT = `2026-12-05T10:00:01Z INFO [api-gateway] Service started on port 8080
2026-12-05T10:00:03Z DEBUG [config-loader] Loaded 14 environment settings
2026-12-05T10:00:05Z INFO [db-pool] Initialized connection pool size=20
2026-12-05T10:00:10Z INFO [auth] User login succeeded user_id=1042
2026-12-05T10:00:14Z DEBUG [cache] Cache hit for key session:1042
2026-12-05T10:00:19Z INFO [orders] GET /api/v1/orders status=200 latency=18ms
2026-12-05T10:00:24Z INFO [orders] POST /api/v1/orders status=201 latency=42ms
2026-12-05T10:00:29Z DEBUG [scheduler] Heartbeat check completed in 3ms
2026-12-05T10:00:35Z WARN [cache] Redis latency elevated latency=145ms threshold=100ms
2026-12-05T10:00:41Z INFO [billing] Invoice generated invoice_id=8821
2026-12-05T10:00:46Z DEBUG [auth] Token refreshed for user_id=1042
2026-12-05T10:00:52Z INFO [orders] GET /api/v1/orders/8821 status=200 latency=15ms
2026-12-05T10:01:02Z ERROR [db-pool] Failed to acquire connection from primary-db after 3000ms (attempt 1)
2026-12-05T10:01:05Z ERROR [db-pool] Failed to acquire connection from primary-db after 3000ms (attempt 2)
2026-12-05T10:01:08Z ERROR [db-pool] Failed to acquire connection from primary-db after 3000ms (attempt 3)
2026-12-05T10:01:11Z ERROR [db-pool] Failed to acquire connection from primary-db after 3000ms (attempt 4)
2026-12-05T10:01:14Z CRITICAL [db-pool] Primary database connection pool exhausted; entering degraded mode
2026-12-05T10:01:18Z WARN [api-gateway] Circuit breaker opened for upstream service inventory-svc
2026-12-05T10:01:22Z INFO [health] Health probe returned degraded status=503
2026-12-05T10:01:26Z ERROR [worker] Unhandled exception in job_id=5012 payload={"event":"order_sync","retry":3,"region":"us-east-1","trace":"db.pool.TimeoutError: pool exhausted while waiting on semaphore acquire at connection_pool.py:214 -> query_runner.py:88 -> order_sync.py:42 -> worker_loop.py:119"}
2026-12-05T10:01:31Z DEBUG [db-pool] Attempting failover to replica-db-01
2026-12-05T10:01:36Z INFO [db-pool] Failover connection established on replica-db-01
2026-12-05T10:01:40Z INFO [api-gateway] Circuit breaker half-open for inventory-svc
2026-12-05T10:01:45Z INFO [orders] GET /api/v1/orders status=200 latency=24ms
2026-12-05T10:01:50Z DEBUG [cache] Cache hit for key catalog:featured
2026-12-05T10:01:55Z INFO [auth] User login succeeded user_id=2089
2026-12-05T10:02:01Z INFO [billing] Payment captured payment_id=9914
2026-12-05T10:02:06Z DEBUG [scheduler] Cleanup job removed 12 expired sessions
2026-12-05T10:02:12Z INFO [orders] POST /api/v1/orders status=201 latency=39ms
2026-12-05T10:02:18Z WARN [memory] Heap usage at 81% of configured limit
2026-12-05T10:02:24Z CRITICAL [worker] OutOfMemoryError in background worker pod=worker-03; restarting process
2026-12-05T10:02:30Z INFO [worker] Worker pod=worker-03 restarted successfully
2026-12-05T10:02:36Z DEBUG [health] All readiness checks passing
2026-12-05T10:02:42Z INFO [orders] GET /api/v1/orders status=200 latency=19ms
2026-12-05T10:02:48Z INFO [api-gateway] Request throughput stabilized at 152 req/s`;

const state = {
  csvFile: null,
  logFile: null,
};

const elements = {
  apiBaseUrl: document.getElementById("api-base-url"),
  healthBadge: document.getElementById("health-badge"),
  healthText: document.getElementById("health-text"),
  checkHealthBtn: document.getElementById("check-health-btn"),

  tabButtons: document.querySelectorAll(".tab-btn"),
  panelCsv: document.getElementById("panel-csv"),
  panelLogs: document.getElementById("panel-logs"),

  csvForm: document.getElementById("csv-form"),
  csvDropzone: document.getElementById("csv-dropzone"),
  csvFileInput: document.getElementById("csv-file-input"),
  csvFileLabel: document.getElementById("csv-file-label"),
  csvFileMeta: document.getElementById("csv-file-meta"),
  zThresholdInput: document.getElementById("z-threshold-input"),
  analyzeCsvBtn: document.getElementById("analyze-csv-btn"),
  clearCsvBtn: document.getElementById("clear-csv-btn"),
  loadSampleCsvBtn: document.getElementById("load-sample-csv-btn"),
  csvError: document.getElementById("csv-error"),
  csvResults: document.getElementById("csv-results"),
  csvSummaryCards: document.getElementById("csv-summary-cards"),
  csvThresholdBadge: document.getElementById("csv-threshold-badge"),
  csvStatsBody: document.getElementById("csv-stats-body"),
  csvAnomalyBadge: document.getElementById("csv-anomaly-badge"),
  csvAnomaliesEmpty: document.getElementById("csv-anomalies-empty"),
  csvAnomaliesWrap: document.getElementById("csv-anomalies-wrap"),
  csvAnomaliesBody: document.getElementById("csv-anomalies-body"),

  logsForm: document.getElementById("logs-form"),
  logDropzone: document.getElementById("log-dropzone"),
  logFileInput: document.getElementById("log-file-input"),
  logFileLabel: document.getElementById("log-file-label"),
  logFileMeta: document.getElementById("log-file-meta"),
  logTextInput: document.getElementById("log-text-input"),
  logCharCount: document.getElementById("log-char-count"),
  analyzeLogsBtn: document.getElementById("analyze-logs-btn"),
  clearLogsBtn: document.getElementById("clear-logs-btn"),
  loadSampleLogsBtn: document.getElementById("load-sample-logs-btn"),
  logsError: document.getElementById("logs-error"),
  logsResults: document.getElementById("logs-results"),
  logsSummaryCards: document.getElementById("logs-summary-cards"),
  logsTotalBadge: document.getElementById("logs-total-badge"),
  logsLevelGrid: document.getElementById("logs-level-grid"),
  logsAnomalyBadge: document.getElementById("logs-anomaly-badge"),
  logsAnomaliesEmpty: document.getElementById("logs-anomalies-empty"),
  logsAnomaliesWrap: document.getElementById("logs-anomalies-wrap"),
  logsAnomaliesBody: document.getElementById("logs-anomalies-body"),
};

function escapeHtml(value) {
  if (value === null || value === undefined) {
    return "";
  }
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getApiBaseUrl() {
  const raw = elements.apiBaseUrl.value.trim();
  return raw.replace(/\/+$/, "");
}

function formatNumber(value, decimals = 2) {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return "—";
  }
  if (Number.isInteger(value)) {
    return value.toLocaleString();
  }
  return Number(value).toLocaleString(undefined, {
    maximumFractionDigits: decimals,
  });
}

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function setLoading(button, isLoading, defaultLabel, loadingLabel) {
  button.disabled = isLoading;
  button.classList.toggle("loading", isLoading);
  const labelSpan = button.querySelector(".btn-label");
  if (labelSpan) {
    labelSpan.textContent = isLoading ? loadingLabel : defaultLabel;
  }
}

function showError(container, message) {
  container.textContent = message;
  container.classList.remove("hidden");
}

function hideError(container) {
  container.textContent = "";
  container.classList.add("hidden");
}

async function parseErrorResponse(response) {
  try {
    const data = await response.json();
    if (data && typeof data.detail === "string") {
      return data.detail;
    }
    if (data && Array.isArray(data.detail)) {
      return data.detail.map((item) => item.msg || JSON.stringify(item)).join("; ");
    }
  } catch {
    // Fallback to HTTP status text when body is not JSON.
  }
  return `Request failed with status ${response.status} ${response.statusText}`.trim();
}

async function checkApiHealth() {
  const baseUrl = getApiBaseUrl();
  elements.healthBadge.dataset.status = "checking";
  elements.healthText.textContent = "Checking API...";

  if (!baseUrl) {
    elements.healthBadge.dataset.status = "error";
    elements.healthText.textContent = "Invalid API URL";
    return false;
  }

  try {
    const response = await fetch(`${baseUrl}/health`);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const payload = await response.json();
    if (payload && payload.status === "ok") {
      elements.healthBadge.dataset.status = "ok";
      elements.healthText.textContent = "API Connected";
      return true;
    }
    throw new Error("Unexpected health payload");
  } catch {
    elements.healthBadge.dataset.status = "error";
    elements.healthText.textContent = "API Offline";
    return false;
  }
}

function switchTab(targetTab) {
  elements.tabButtons.forEach((btn) => {
    const isActive = btn.dataset.tab === targetTab;
    btn.classList.toggle("active", isActive);
    btn.setAttribute("aria-selected", String(isActive));
  });

  const showCsv = targetTab === "csv";
  elements.panelCsv.classList.toggle("hidden", !showCsv);
  elements.panelCsv.classList.toggle("active", showCsv);
  elements.panelLogs.classList.toggle("hidden", showCsv);
  elements.panelLogs.classList.toggle("active", !showCsv);
}

function setCsvFile(file, sourceNote = "") {
  state.csvFile = file;
  if (!file) {
    elements.csvFileLabel.textContent = "Choose a CSV file or drag & drop here";
    elements.csvFileMeta.textContent = "Supports UTF-8 CSV files with numeric metric columns";
    elements.csvFileInput.value = "";
    return;
  }
  elements.csvFileLabel.textContent = file.name;
  const note = sourceNote ? ` · ${sourceNote}` : "";
  elements.csvFileMeta.textContent = `${formatBytes(file.size)}${note}`;
}

function setLogFile(file) {
  state.logFile = file;
  if (!file) {
    elements.logFileLabel.textContent = "Choose a log file or drag & drop";
    elements.logFileMeta.textContent = "Uploaded file takes precedence over pasted text if selected";
    elements.logFileInput.value = "";
    return;
  }
  elements.logFileLabel.textContent = file.name;
  elements.logFileMeta.textContent = `${formatBytes(file.size)} · Ready to upload`;
}

function updateLogLineCounter() {
  const raw = elements.logTextInput.value;
  const nonEmptyCount = raw
    .split(/\r?\n/)
    .filter((line) => line.trim().length > 0).length;
  elements.logCharCount.textContent = `${nonEmptyCount} non-empty ${nonEmptyCount === 1 ? "line" : "lines"}`;
}

function wireDropzone(dropzoneEl, fileInputEl, onFileSelected) {
  ["dragenter", "dragover"].forEach((eventName) => {
    dropzoneEl.addEventListener(eventName, (event) => {
      event.preventDefault();
      dropzoneEl.classList.add("drag-over");
    });
  });

  ["dragleave", "drop"].forEach((eventName) => {
    dropzoneEl.addEventListener(eventName, (event) => {
      event.preventDefault();
      dropzoneEl.classList.remove("drag-over");
    });
  });

  dropzoneEl.addEventListener("drop", (event) => {
    const files = event.dataTransfer && event.dataTransfer.files;
    if (files && files.length > 0) {
      onFileSelected(files[0]);
    }
  });

  fileInputEl.addEventListener("change", () => {
    if (fileInputEl.files && fileInputEl.files.length > 0) {
      onFileSelected(fileInputEl.files[0]);
    }
  });
}

function renderCsvResults(data) {
  const missingEntries = Object.values(data.missing_values || {});
  const totalMissing = missingEntries.reduce((sum, item) => sum + (item.count || 0), 0);

  elements.csvSummaryCards.innerHTML = `
    <div class="metric-card">
      <div class="metric-label">Total Rows</div>
      <div class="metric-value">${escapeHtml(formatNumber(data.row_count, 0))}</div>
      <div class="metric-sub">Records analyzed</div>
    </div>
    <div class="metric-card">
      <div class="metric-label">Columns</div>
      <div class="metric-value">${escapeHtml(formatNumber(data.column_count, 0))}</div>
      <div class="metric-sub">${escapeHtml(String(Object.keys(data.numeric_stats || {}).length))} numeric columns</div>
    </div>
    <div class="metric-card">
      <div class="metric-label">Missing Values</div>
      <div class="metric-value">${escapeHtml(formatNumber(totalMissing, 0))}</div>
      <div class="metric-sub">Across all columns</div>
    </div>
    <div class="metric-card ${data.anomaly_count > 0 ? "alert-accent" : ""}">
      <div class="metric-label">Anomalies Found</div>
      <div class="metric-value">${escapeHtml(formatNumber(data.anomaly_count, 0))}</div>
      <div class="metric-sub">Z-score &amp; IQR flagged rows</div>
    </div>
  `;

  elements.csvThresholdBadge.textContent = `|z| > ${data.z_threshold}`;

  const columns = data.columns || [];
  const missingMap = data.missing_values || {};
  const statsMap = data.numeric_stats || {};

  elements.csvStatsBody.innerHTML = columns
    .map((col) => {
      const missing = missingMap[col] || { count: 0, percentage: 0 };
      const stats = statsMap[col];
      const missingDisplay = `${missing.count} (${missing.percentage}%)`;

      if (!stats) {
        return `
          <tr>
            <td><strong>${escapeHtml(col)}</strong></td>
            <td>${escapeHtml(missingDisplay)}</td>
            <td colspan="7" class="field-hint">Non-numeric column</td>
          </tr>
        `;
      }

      return `
        <tr>
          <td><strong>${escapeHtml(col)}</strong></td>
          <td>${escapeHtml(missingDisplay)}</td>
          <td>${escapeHtml(formatNumber(stats.mean))}</td>
          <td>${escapeHtml(formatNumber(stats.std))}</td>
          <td>${escapeHtml(formatNumber(stats.min))}</td>
          <td>${escapeHtml(formatNumber(stats.q1))}</td>
          <td>${escapeHtml(formatNumber(stats.median))}</td>
          <td>${escapeHtml(formatNumber(stats.q3))}</td>
          <td>${escapeHtml(formatNumber(stats.max))}</td>
        </tr>
      `;
    })
    .join("");

  const anomalies = data.anomalies || [];
  elements.csvAnomalyBadge.textContent = `${anomalies.length} flagged`;
  elements.csvAnomalyBadge.className = `badge ${anomalies.length > 0 ? "badge-danger" : "badge-ok"}`;

  if (anomalies.length === 0) {
    elements.csvAnomaliesEmpty.classList.remove("hidden");
    elements.csvAnomaliesWrap.classList.add("hidden");
    elements.csvAnomaliesBody.innerHTML = "";
  } else {
    elements.csvAnomaliesEmpty.classList.add("hidden");
    elements.csvAnomaliesWrap.classList.remove("hidden");

    elements.csvAnomaliesBody.innerHTML = anomalies
      .map((item) => {
        const flaggedCols = new Set((item.reasons || []).map((r) => r.column));
        const kvChips = Object.entries(item.row_data || {})
          .map(([key, val]) => {
            const cls = flaggedCols.has(key) ? "kv-chip flagged" : "kv-chip";
            const displayVal = val === null || val === undefined ? "null" : String(val);
            return `<span class="${cls}">${escapeHtml(key)}: ${escapeHtml(displayVal)}</span>`;
          })
          .join("");

        const reasonsHtml = (item.reasons || [])
          .map((reason) => {
            const methodClass = reason.method === "iqr" ? "method-tag iqr" : "method-tag";
            const methodLabel = reason.method === "iqr" ? "IQR" : "Z-SCORE";
            return `<li><span class="${methodClass}">${methodLabel}</span>${escapeHtml(reason.message)}</li>`;
          })
          .join("");

        return `
          <tr class="anomaly-row">
            <td><strong>#${escapeHtml(String(item.row_index))}</strong></td>
            <td><div class="row-kv-list">${kvChips}</div></td>
            <td><ul class="reason-list">${reasonsHtml}</ul></td>
          </tr>
        `;
      })
      .join("");
  }

  elements.csvResults.classList.remove("hidden");
}

function renderLogsResults(data) {
  const counts = data.level_counts || {};
  const errorAndCritical = (counts.ERROR || 0) + (counts.CRITICAL || 0);

  elements.logsSummaryCards.innerHTML = `
    <div class="metric-card">
      <div class="metric-label">Total Log Lines</div>
      <div class="metric-value">${escapeHtml(formatNumber(data.total_lines, 0))}</div>
      <div class="metric-sub">Non-empty entries parsed</div>
    </div>
    <div class="metric-card ${errorAndCritical > 0 ? "alert-accent" : ""}">
      <div class="metric-label">Error Rate</div>
      <div class="metric-value">${escapeHtml(formatNumber(data.error_rate_pct))}%</div>
      <div class="metric-sub">${escapeHtml(String(errorAndCritical))} ERROR + CRITICAL lines</div>
    </div>
    <div class="metric-card ${data.anomaly_count > 0 ? "alert-accent" : ""}">
      <div class="metric-label">Anomalies Found</div>
      <div class="metric-value">${escapeHtml(formatNumber(data.anomaly_count, 0))}</div>
      <div class="metric-sub">Severity, burst, or length flags</div>
    </div>
  `;

  elements.logsTotalBadge.textContent = `${data.total_lines} lines`;

  const orderedLevels = ["CRITICAL", "ERROR", "WARNING", "INFO", "DEBUG", "UNKNOWN"];
  elements.logsLevelGrid.innerHTML = orderedLevels
    .map((level) => {
      const count = counts[level] ?? 0;
      return `
        <div class="level-tile">
          <span class="level-pill level-${escapeHtml(level)}">${escapeHtml(level)}</span>
          <span class="level-count">${escapeHtml(formatNumber(count, 0))}</span>
        </div>
      `;
    })
    .join("");

  const anomalies = data.anomalies || [];
  elements.logsAnomalyBadge.textContent = `${anomalies.length} flagged`;
  elements.logsAnomalyBadge.className = `badge ${anomalies.length > 0 ? "badge-danger" : "badge-ok"}`;

  if (anomalies.length === 0) {
    elements.logsAnomaliesEmpty.classList.remove("hidden");
    elements.logsAnomaliesWrap.classList.add("hidden");
    elements.logsAnomaliesBody.innerHTML = "";
  } else {
    elements.logsAnomaliesEmpty.classList.add("hidden");
    elements.logsAnomaliesWrap.classList.remove("hidden");

    elements.logsAnomaliesBody.innerHTML = anomalies
      .map((entry) => {
        const level = entry.level || "UNKNOWN";
        return `
          <tr class="anomaly-row">
            <td><strong>L${escapeHtml(String(entry.line_number))}</strong></td>
            <td><span class="level-pill level-${escapeHtml(level)}">${escapeHtml(level)}</span></td>
            <td>${escapeHtml(entry.reason)}</td>
            <td class="log-content-cell">${escapeHtml(entry.content)}</td>
          </tr>
        `;
      })
      .join("");
  }

  elements.logsResults.classList.remove("hidden");
}

async function handleCsvSubmit(event) {
  event.preventDefault();
  hideError(elements.csvError);

  if (!state.csvFile) {
    showError(elements.csvError, "Please select a CSV file or click 'Load Sample CSV' first.");
    return;
  }

  const zValue = Number.parseFloat(elements.zThresholdInput.value);
  if (!Number.isFinite(zValue) || zValue <= 0) {
    showError(elements.csvError, "Z-Score Threshold must be a positive number.");
    return;
  }

  const baseUrl = getApiBaseUrl();
  if (!baseUrl) {
    showError(elements.csvError, "Please enter a valid API Base URL.");
    return;
  }

  const formData = new FormData();
  formData.append("file", state.csvFile);

  setLoading(elements.analyzeCsvBtn, true, "Analyze CSV", "Analyzing...");
  try {
    const url = `${baseUrl}/api/analyze/csv?z_threshold=${encodeURIComponent(zValue)}`;
    const response = await fetch(url, {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      const errorMessage = await parseErrorResponse(response);
      throw new Error(errorMessage);
    }

    const payload = await response.json();
    renderCsvResults(payload);
    checkApiHealth();
  } catch (err) {
    const message =
      err instanceof TypeError
        ? `Could not reach API at ${baseUrl}. Ensure the FastAPI server is running.`
        : err.message;
    showError(elements.csvError, message);
  } finally {
    setLoading(elements.analyzeCsvBtn, false, "Analyze CSV", "Analyzing...");
  }
}

async function handleLogsSubmit(event) {
  event.preventDefault();
  hideError(elements.logsError);

  const rawText = elements.logTextInput.value;
  if (!state.logFile && !rawText.trim()) {
    showError(
      elements.logsError,
      "Please upload a log file, paste raw logs, or click 'Load Sample Logs'."
    );
    return;
  }

  const baseUrl = getApiBaseUrl();
  if (!baseUrl) {
    showError(elements.logsError, "Please enter a valid API Base URL.");
    return;
  }

  const formData = new FormData();
  if (state.logFile) {
    formData.append("file", state.logFile);
  } else {
    formData.append("log_text", rawText);
  }

  setLoading(elements.analyzeLogsBtn, true, "Analyze Logs", "Analyzing...");
  try {
    const response = await fetch(`${baseUrl}/api/analyze/logs`, {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      const errorMessage = await parseErrorResponse(response);
      throw new Error(errorMessage);
    }

    const payload = await response.json();
    renderLogsResults(payload);
    checkApiHealth();
  } catch (err) {
    const message =
      err instanceof TypeError
        ? `Could not reach API at ${baseUrl}. Ensure the FastAPI server is running.`
        : err.message;
    showError(elements.logsError, message);
  } finally {
    setLoading(elements.analyzeLogsBtn, false, "Analyze Logs", "Analyzing...");
  }
}

function init() {
  elements.tabButtons.forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab));
  });

  elements.checkHealthBtn.addEventListener("click", checkApiHealth);
  elements.apiBaseUrl.addEventListener("change", checkApiHealth);

  wireDropzone(elements.csvDropzone, elements.csvFileInput, (file) => {
    hideError(elements.csvError);
    setCsvFile(file);
  });

  wireDropzone(elements.logDropzone, elements.logFileInput, (file) => {
    hideError(elements.logsError);
    setLogFile(file);
  });

  elements.logTextInput.addEventListener("input", () => {
    if (state.logFile) {
      setLogFile(null);
    }
    updateLogLineCounter();
  });

  elements.loadSampleCsvBtn.addEventListener("click", () => {
    hideError(elements.csvError);
    const sampleFile = new File([SAMPLE_CSV_CONTENT], "metrics_sample.csv", {
      type: "text/csv",
    });
    setCsvFile(sampleFile, "Built-in sample dataset (30 rows)");
    elements.zThresholdInput.value = "2.5";
  });

  elements.loadSampleLogsBtn.addEventListener("click", () => {
    hideError(elements.logsError);
    setLogFile(null);
    elements.logTextInput.value = SAMPLE_LOG_CONTENT;
    updateLogLineCounter();
  });

  elements.clearCsvBtn.addEventListener("click", () => {
    hideError(elements.csvError);
    setCsvFile(null);
    elements.zThresholdInput.value = "2.5";
    elements.csvResults.classList.add("hidden");
  });

  elements.clearLogsBtn.addEventListener("click", () => {
    hideError(elements.logsError);
    setLogFile(null);
    elements.logTextInput.value = "";
    updateLogLineCounter();
    elements.logsResults.classList.add("hidden");
  });

  elements.csvForm.addEventListener("submit", handleCsvSubmit);
  elements.logsForm.addEventListener("submit", handleLogsSubmit);

  updateLogLineCounter();
  checkApiHealth();
}

init();
