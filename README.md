# Smart Log & CSV Anomaly Analyzer

A full-stack web application that analyzes CSV datasets and application logs to identify unusual patterns, detect statistical anomalies, and visualize potential issues through an interactive dashboard.

<p align="center">
  <a href="https://smart-log-csv-anomaly-analyzer.vercel.app/"><strong>🚀 Live Demo</strong></a> •
  <a href="https://smart-log-csv-anomaly-analyzer-api.onrender.com/docs"><strong>📘 API Documentation</strong></a> •
  <a href="https://github.com/khabeershaik/smart-log-csv-anomaly-analyzer"><strong>💻 GitHub Repository</strong></a>
</p>

---

## Overview

Smart Log & CSV Anomaly Analyzer is a web-based diagnostic tool designed to simplify the analysis of numerical datasets and application server logs.

The application uses statistical techniques to identify unusual data points, missing values, and abnormal log patterns. Analysis results are presented through an interactive dashboard with metric trend charts, anomaly highlighting, and log severity visualizations.

It consists of a Python FastAPI backend and a responsive frontend built using HTML, CSS, and JavaScript.

## Features

### 1. CSV Anomaly Detection

- Upload and analyze CSV datasets.
- Generate descriptive statistics for numerical columns.
- Identify missing values and their percentages.
- Detect anomalies using Z-Score and Interquartile Range (IQR).
- Configure the Z-Score detection threshold.
- Handle zero-variance numerical columns safely.
- Visualize numerical metrics using interactive trend charts.
- Highlight anomalous data points in the chart.

### 2. Application Log Analysis

- Upload log files or paste raw log text.
- Classify log entries by severity:
  - DEBUG
  - INFO
  - WARNING
  - ERROR
  - CRITICAL
- Calculate error rates and severity distributions.
- Identify repeated error patterns.
- Detect unusually long log entries.
- Visualize severity counts using interactive charts.

### 3. Interactive Dashboard

- Responsive user interface.
- Live backend health monitoring.
- Built-in sample CSV and log datasets.
- Configurable analysis settings.
- Structured analysis results and anomaly reports.
- Interactive data visualizations powered by Chart.js.

## Technology Stack

| Component | Technologies |
|---|---|
| Frontend | HTML5, CSS3, JavaScript |
| Data Visualization | Chart.js |
| Backend | Python, FastAPI |
| Data Processing | Pandas, NumPy |
| API Server | Uvicorn |
| Deployment | Vercel, Render |
| Version Control | Git, GitHub |

## System Architecture

```mermaid
flowchart TD
    A[User] --> B[Frontend Dashboard]
    B --> C[JavaScript Fetch API]
    C --> D[FastAPI Backend]
    D --> E[CSV Analyzer]
    D --> F[Log Analyzer]
    E --> G[Pandas and NumPy]
    F --> H[Log Pattern Analysis]
    G --> I[Analysis Results]
    H --> I
    I --> D
    D --> B
    B --> J[Chart.js Visualizations]
```

## Project Structure

```text
smart-log-csv-anomaly-analyzer/
│
├── backend/
│   ├── __init__.py
│   ├── main.py
│   ├── analyzer.py
│   └── requirements.txt
│
├── frontend/
│   ├── index.html
│   ├── styles.css
│   └── app.js
│
├── sample_data/
│   ├── metrics_sample.csv
│   └── server_logs_sample.log
│
├── .gitignore
└── README.md
```

## Getting Started

Follow these steps to run the project locally.

### 1. Clone the Repository

```bash
git clone https://github.com/khabeershaik/smart-log-csv-anomaly-analyzer.git
cd smart-log-csv-anomaly-analyzer
```

### 2. Set Up the Backend

Navigate to the backend directory:

```bash
