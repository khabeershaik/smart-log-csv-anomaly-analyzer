from typing import Any, Optional

from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware

try:
    from .analyzer import analyze_csv, analyze_logs
except ImportError:
    from analyzer import analyze_csv, analyze_logs

app = FastAPI(
    title="Smart Log & CSV Anomaly Analyzer API",
    version="1.0.0",
    description="Backend API for CSV numeric anomaly detection and application log analysis.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health_check() -> dict[str, str]:
    """Return service health status."""
    return {"status": "ok"}


@app.post("/api/analyze/csv")
async def analyze_csv_endpoint(
    file: UploadFile = File(...),
    z_threshold: float = 2.5,
) -> dict[str, Any]:
    """Analyze an uploaded CSV file for summary statistics and numeric anomalies."""
    try:
        file_bytes = await file.read()
        return analyze_csv(file_bytes=file_bytes, z_threshold=z_threshold)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.post("/api/analyze/logs")
async def analyze_logs_endpoint(
    file: Optional[UploadFile] = File(None),
    log_text: Optional[str] = Form(None),
) -> dict[str, Any]:
    """Analyze uploaded log file or raw log text for severity counts and anomalies."""
    raw_text: Optional[str] = None

    if file is not None and file.filename:
        file_bytes = await file.read()
        try:
            raw_text = file_bytes.decode("utf-8-sig")
        except UnicodeDecodeError as exc:
            raise HTTPException(
                status_code=400,
                detail="Log file must be valid UTF-8 text.",
            ) from exc
    elif log_text is not None:
        raw_text = log_text

    if raw_text is None or not raw_text.strip():
        raise HTTPException(
            status_code=400,
            detail="Provide either a non-empty log file or log_text.",
        )

    try:
        return analyze_logs(raw_text)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
