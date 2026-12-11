# Smart Log & CSV Anomaly Analyzer

A full-stack web application for detecting statistical anomalies in CSV datasets and identifying unusual patterns in application server logs.

**Live Demo:** https://smart-log-csv-anomaly-analyzer.vercel.app/

**Backend API:** https://smart-log-csv-anomaly-analyzer-api.onrender.com/

**API Documentation:** https://smart-log-csv-anomaly-analyzer-api.onrender.com/docs

---

## Overview

Smart Log & CSV Anomaly Analyzer is a web-based diagnostic tool designed to analyze numerical datasets and application logs.

It uses statistical techniques to identify unusual data points, missing values, severity spikes, and repeated error patterns, presenting the results through an interactive dashboard.

The application consists of a Python FastAPI backend and a responsive HTML, CSS, and JavaScript frontend.

## Features

### CSV Anomaly Detection
- Upload and analyze CSV files.
- Generate descriptive statistics for numerical columns.
- Identify missing values and their percentages.
- Detect anomalies using Z-Score and Interquartile Range (IQR).
- Configure the Z-Score detection threshold.
- Handle zero-variance numerical columns safely.

### Application Log Analysis
- Analyze uploaded log files or pasted raw log text.
- Classify log entries by severity:
  - DEBUG
  - INFO
  - WARNING
  - ERROR
  - CRITICAL
- Calculate error rates and severity distributions.
- Identify repeated error patterns.
- Detect unusually long log entries.

### Interactive Dashboard
- Responsive web interface.
- Live backend health monitoring.
- Built-in sample CSV and log datasets.
- Configurable analysis settings.
- Structured results and anomaly reports.

## Technology Stack

| Component | Technologies |
|---|---|
| Frontend | HTML5, CSS3, JavaScript |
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

Follow these instructions to run the project locally.

### 1. Clone the Repository

```bash
git clone https://github.com/khabeershaik/smart-log-csv-anomaly-analyzer.git
```

```bash
cd smart-log-csv-anomaly-analyzer
```

### 2. Set Up the Backend

Navigate to the backend directory:

```bash
cd backend
```

Create a virtual environment:

```bash
python -m venv venv
```

Activate the environment.

Windows:

```bash
venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

### 3. Start the Backend Server

```bash
uvicorn main:app --reload
```

The backend will run at:

`http://127.0.0.1:8000`

API documentation:

`http://127.0.0.1:8000/docs`

### 4. Run the Frontend

Open the `frontend/index.html` file in your browser.

Set the API Base URL to:

`http://127.0.0.1:8000`

You can now use the application locally.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Backend health check |
| POST | `/api/analyze/csv` | Analyze CSV files |
| POST | `/api/analyze/logs` | Analyze application logs |

Interactive API documentation is available at:

https://smart-log-csv-anomaly-analyzer-api.onrender.com/docs

## Deployment

The application is deployed using separate frontend and backend hosting services.

**Frontend – Vercel**
- Hosts the static web application.
- Provides a public website URL.
- Supports automatic deployments through GitHub.

**Backend – Render**
- Hosts the Python FastAPI application.
- Handles CSV and log analysis requests.
- Exposes REST API endpoints to the frontend.

## Sample Datasets

The repository includes sample datasets for testing:

- `metrics_sample.csv` – Sample server metrics containing injected anomalies and missing values.
- `server_logs_sample.log` – Sample application logs containing error patterns.

## Future Improvements

- Advanced anomaly detection techniques.
- More configurable detection parameters.
- Enhanced data visualization.
- Historical analysis and reporting.
- Exportable anomaly reports.

## Author

**Khabeer Shaik**

GitHub: https://github.com/khabeershaik

---

If you find this project useful, consider giving the repository a ⭐!
