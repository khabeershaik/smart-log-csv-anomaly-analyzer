import io
import math
import re
from collections import Counter
from typing import Any

import numpy as np
import pandas as pd

LOG_LEVEL_PATTERN = re.compile(
    r"\b(CRITICAL|ERROR|WARNING|WARN|INFO|DEBUG)\b",
    re.IGNORECASE,
)
TIMESTAMP_PREFIX_PATTERN = re.compile(
    r"^\s*(?:\d{4}-\d{2}-\d{2}[T\s]\d{2}:\d{2}:\d{2}(?:[.,]\d+)?(?:Z|[+-]\d{2}:?\d{2})?|"
    r"[A-Z][a-z]{2}\s+\d{1,2}\s+\d{2}:\d{2}:\d{2})\s*"
)
UUID_PATTERN = re.compile(
    r"\b[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}\b"
)
IP_PATTERN = re.compile(r"\b\d{1,3}(?:\.\d{1,3}){3}(?::\d+)?\b")
HEX_PATTERN = re.compile(r"\b0x[0-9a-fA-F]+\b")
NUMBER_PATTERN = re.compile(r"\b\d+(?:\.\d+)?\b")

CANONICAL_LEVELS = ("DEBUG", "INFO", "WARNING", "ERROR", "CRITICAL", "UNKNOWN")


def _to_native(value: Any) -> Any:
    """Convert NumPy or pandas scalar values to JSON-safe native Python types."""
    if value is None:
        return None
    if isinstance(value, (bool, np.bool_)):
        return bool(value)
    if isinstance(value, (int, np.integer)):
        return int(value)
    if isinstance(value, (float, np.floating)):
        float_val = float(value)
        if not math.isfinite(float_val):
            return None
        return float_val
    if pd.isna(value):
        return None
    return value


def _round_float(value: float | None, digits: int = 4) -> float | None:
    """Round a finite float value or return None if missing."""
    if value is None or not math.isfinite(value):
        return None
    return round(float(value), digits)


def _normalize_log_signature(line: str) -> str:
    """Normalize variable tokens in a log line to group near-identical messages."""
    normalized = TIMESTAMP_PREFIX_PATTERN.sub("", line.strip())
    normalized = UUID_PATTERN.sub("<UUID>", normalized)
    normalized = IP_PATTERN.sub("<IP>", normalized)
    normalized = HEX_PATTERN.sub("<HEX>", normalized)
    normalized = NUMBER_PATTERN.sub("<NUM>", normalized)
    return re.sub(r"\s+", " ", normalized).strip().lower()


def _extract_log_level(line: str) -> str:
    """Extract and normalize the severity level from a log line."""
    match = LOG_LEVEL_PATTERN.search(line)
    if not match:
        return "UNKNOWN"
    token = match.group(1).upper()
    if token == "WARN":
        return "WARNING"
    return token


def analyze_csv(file_bytes: bytes, z_threshold: float = 2.5) -> dict[str, Any]:
    """Analyze a CSV payload for dataset overview, numeric statistics, and row anomalies.

    Args:
        file_bytes: Raw UTF-8 encoded CSV file content.
        z_threshold: Absolute Z-score threshold above which a value is flagged.

    Returns:
        Dictionary containing dataset overview, per-column statistics, and flagged rows.

    Raises:
        ValueError: If the threshold is invalid or the CSV is empty or malformed.
    """
    if not math.isfinite(z_threshold) or z_threshold <= 0:
        raise ValueError("z_threshold must be a positive finite number.")

    if not file_bytes or not file_bytes.strip():
        raise ValueError("CSV file is empty.")

    try:
        text = file_bytes.decode("utf-8-sig")
    except UnicodeDecodeError as exc:
        raise ValueError("CSV file must be valid UTF-8 text.") from exc

    try:
        df = pd.read_csv(io.StringIO(text))
    except pd.errors.EmptyDataError as exc:
        raise ValueError("CSV file contains no data.") from exc
    except pd.errors.ParserError as exc:
        raise ValueError(f"Malformed CSV file: {exc}") from exc
    except Exception as exc:
        raise ValueError(f"Failed to parse CSV file: {exc}") from exc

    if df.empty or len(df.columns) == 0:
        raise ValueError("CSV file contains no data rows.")

    row_count = int(len(df))
    column_count = int(len(df.columns))
    columns = [str(col) for col in df.columns]

    missing_values: dict[str, dict[str, float | int]] = {}
    for col in df.columns:
        missing_count = int(df[col].isna().sum())
        missing_pct = round((missing_count / row_count) * 100.0, 2)
        missing_values[str(col)] = {
            "count": missing_count,
            "percentage": missing_pct,
        }

    numeric_columns = [str(col) for col in df.select_dtypes(include=[np.number]).columns]
    numeric_stats: dict[str, dict[str, float | None]] = {}
    column_bounds: dict[str, dict[str, float | None]] = {}

    for col in numeric_columns:
        series = df[col].dropna().astype(float)
        if series.empty:
            numeric_stats[col] = {
                "mean": None,
                "std": None,
                "min": None,
                "q1": None,
                "median": None,
                "q3": None,
                "max": None,
            }
            column_bounds[col] = {
                "mean": None,
                "std": None,
                "iqr_lower": None,
                "iqr_upper": None,
            }
            continue

        mean_val = float(series.mean())
        std_val = float(series.std(ddof=1)) if len(series) > 1 else 0.0
        min_val = float(series.min())
        q1_val = float(series.quantile(0.25))
        median_val = float(series.median())
        q3_val = float(series.quantile(0.75))
        max_val = float(series.max())
        iqr_val = q3_val - q1_val

        numeric_stats[col] = {
            "mean": _round_float(mean_val),
            "std": _round_float(std_val),
            "min": _round_float(min_val),
            "q1": _round_float(q1_val),
            "median": _round_float(median_val),
            "q3": _round_float(q3_val),
            "max": _round_float(max_val),
        }

        column_bounds[col] = {
            "mean": mean_val,
            "std": std_val if math.isfinite(std_val) and std_val > 0 else None,
            "iqr_lower": q1_val - 1.5 * iqr_val if iqr_val > 0 else None,
            "iqr_upper": q3_val + 1.5 * iqr_val if iqr_val > 0 else None,
        }

    rows: list[dict[str, Any]] = []
    anomalies: list[dict[str, Any]] = []
    for idx, row in df.iterrows():
        row_data = {str(col): _to_native(row[col]) for col in df.columns}
        rows.append(
            {
                "row_index": int(idx),
                "row_data": row_data,
            }
        )
        reasons: list[dict[str, Any]] = []
        for col in numeric_columns:
            raw_val = row[col]
            if pd.isna(raw_val):
                continue
            val = float(raw_val)
            if not math.isfinite(val):
                continue

            bounds = column_bounds[col]
            mean_val = bounds["mean"]
            std_val = bounds["std"]
            if mean_val is not None and std_val is not None and std_val > 0:
                z_score = (val - mean_val) / std_val
                if abs(z_score) > z_threshold:
                    reasons.append(
                        {
                            "column": col,
                            "value": _to_native(raw_val),
                            "method": "z_score",
                            "z_score": round(z_score, 4),
                            "threshold": float(z_threshold),
                            "message": (
                                f"{col}={_to_native(raw_val)} has |z|={abs(z_score):.2f} "
                                f"> {z_threshold}"
                            ),
                        }
                    )

            iqr_lower = bounds["iqr_lower"]
            iqr_upper = bounds["iqr_upper"]
            if iqr_lower is not None and iqr_upper is not None:
                if val < iqr_lower:
                    reasons.append(
                        {
                            "column": col,
                            "value": _to_native(raw_val),
                            "method": "iqr",
                            "bound_type": "lower",
                            "threshold": round(iqr_lower, 4),
                            "message": (
                                f"{col}={_to_native(raw_val)} < lower IQR bound "
                                f"{iqr_lower:.4f}"
                            ),
                        }
                    )
                elif val > iqr_upper:
                    reasons.append(
                        {
                            "column": col,
                            "value": _to_native(raw_val),
                            "method": "iqr",
                            "bound_type": "upper",
                            "threshold": round(iqr_upper, 4),
                            "message": (
                                f"{col}={_to_native(raw_val)} > upper IQR bound "
                                f"{iqr_upper:.4f}"
                            ),
                        }
                    )

        if reasons:
            anomalies.append(
                {
                    "row_index": int(idx),
                    "row_data": row_data,
                    "reasons": reasons,
                }
            )

    return {
        "row_count": row_count,
        "column_count": column_count,
        "columns": columns,
        "missing_values": missing_values,
        "numeric_stats": numeric_stats,
        "z_threshold": float(z_threshold),
        "anomaly_count": len(anomalies),
        "anomalies": anomalies,
        "rows": rows,
    }


def analyze_logs(log_text: str) -> dict[str, Any]:
    """Parse raw application logs and flag anomalous entries.

    Args:
        log_text: Raw multiline log text.

    Returns:
        Dictionary containing line totals, severity distribution, error rate,
        and detected anomalous log lines.

    Raises:
        ValueError: If no non-empty log lines are present.
    """
    if not log_text or not log_text.strip():
        raise ValueError("Log content is empty.")

    parsed_lines: list[dict[str, Any]] = []
    for line_num, raw_line in enumerate(log_text.splitlines(), start=1):
        stripped = raw_line.strip()
        if not stripped:
            continue
        level = _extract_log_level(stripped)
        signature = _normalize_log_signature(stripped)
        parsed_lines.append(
            {
                "line_number": line_num,
                "level": level,
                "signature": signature,
                "length": len(stripped),
                "content": stripped,
            }
        )

    if not parsed_lines:
        raise ValueError("Log content contains no non-empty lines.")

    total_lines = len(parsed_lines)
    level_counts = {level: 0 for level in CANONICAL_LEVELS}
    for entry in parsed_lines:
        level_counts[entry["level"]] += 1

    error_events = level_counts["ERROR"] + level_counts["CRITICAL"]
    error_rate_pct = round((error_events / total_lines) * 100.0, 2)

    error_signatures = Counter(
        entry["signature"]
        for entry in parsed_lines
        if entry["level"] in {"ERROR", "CRITICAL", "WARNING"}
    )

    lengths = np.array([entry["length"] for entry in parsed_lines], dtype=float)
    mean_length = float(np.mean(lengths))
    std_length = float(np.std(lengths, ddof=1)) if len(lengths) > 1 else 0.0
    length_threshold = mean_length + 2.5 * std_length if std_length > 0 else None

    anomalies: list[dict[str, Any]] = []
    for entry in parsed_lines:
        reasons: list[str] = []
        level = entry["level"]

        if level in {"ERROR", "CRITICAL"}:
            reasons.append(f"High-severity event ({level})")

        sig_count = error_signatures.get(entry["signature"], 0)
        if sig_count >= 3:
            reasons.append(f"Repeated error signature ({sig_count} occurrences)")

        if length_threshold is not None and entry["length"] > length_threshold:
            reasons.append(
                f"Unusually long line ({entry['length']} chars > {length_threshold:.1f} threshold)"
            )

        if reasons:
            anomalies.append(
                {
                    "line_number": entry["line_number"],
                    "level": level,
                    "reason": "; ".join(reasons),
                    "content": entry["content"],
                }
            )

    return {
        "total_lines": total_lines,
        "level_counts": level_counts,
        "error_rate_pct": error_rate_pct,
        "anomaly_count": len(anomalies),
        "anomalies": anomalies,
    }
