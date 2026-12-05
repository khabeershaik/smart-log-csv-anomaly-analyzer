# Smart Log & CSV Anomaly Analyzer

A full-stack web application that inspects tabular CSV metrics and raw server logs to detect statistical outliers, missing values, severity spikes, and repeated error patterns in real time.

## Features

- **CSV Statistical Anomaly Detection:** Computes dataset dimensions, per-column missing value counts/percentages, and descriptive statistics (`mean`, `std`, `min`, `Q1`, `median`, `Q3`, `max`) using Pandas and NumPy.
- **Dual Outlier Detection (Z-Score + IQR):** Flags row-level numeric spikes using configurable Z-score thresholds (default `2.5`) alongside Interquartile Range (`1.5 × IQR`) bounds, safely handling zero-variance columns.
- **Server Log Diagnostics:** Classifies log lines by severity (`DEBUG`, `INFO`, `WARNING`, `ERROR`, `CRITICAL`), calculates error rates, and flags high-severity events, repeated normalized error signatures, and unusually long log lines.
- **Interactive Web Dashboard:** Clean browser UI with live API health status, built-in sample dataset loaders, configurable thresholds, and XSS-safe result tables.

## Tech Stack

- **Backend:** Python, FastAPI, Uvicorn, Pandas, NumPy
- **Frontend:** HTML5, CSS3, Vanilla JavaScript (`fetch` API)
- **Sample Data:** Realistic server metrics CSV and application log fixtures

## Project Structure

```text
smart-log-csv-anomaly-analyzer/
├── backend/
│   ├── __init__.py
│   ├── analyzer.py          # Core CSV (Z-score/IQR) & log anomaly detection logic
│   ├── main.py              # FastAPI endpoints, validation, and CORS configuration
│   └── requirements.txt     # Python dependencies
├── frontend/
│   ├── index.html           # Dashboard layout for CSV and Log analyzers
│   ├── styles.css           # Responsive styling and status badges
│   └── app.js               # API integration and safe DOM rendering
├── sample_data/
│   ├── metrics_sample.csv   # Sample server telemetry with injected anomalies & nulls
│   └── server_logs_sample.log # Sample application logs with error bursts
├── .gitignore
└── README.md
