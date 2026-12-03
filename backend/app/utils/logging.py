# app/utils/logging.py

import logging
import sys
import time
from logging.handlers import TimedRotatingFileHandler
from fastapi import Request, Response

class LogConfig:
    LOG_FILE = "app.log"
    LOG_LEVEL = "INFO"
    ROTATE_WHEN = "midnight"
    ROTATE_INTERVAL = 1
    BACKUP_COUNT = 7


def get_logger(name: str = "FastAPI-App") -> logging.Logger:
    logger = logging.getLogger(name)

    if logger.handlers:  # avoid duplicate handlers
        return logger

    logger.setLevel(LogConfig.LOG_LEVEL)

    formatter = logging.Formatter(
        "[%(asctime)s] %(levelname)s: %(message)s",
        "%Y-%m-%d %H:%M:%S"
    )

    # Console logs
    ch = logging.StreamHandler(sys.stdout)
    ch.setFormatter(formatter)
    logger.addHandler(ch)

    # Rotating file logs
    fh = TimedRotatingFileHandler(
        LogConfig.LOG_FILE,
        when=LogConfig.ROTATE_WHEN,
        interval=LogConfig.ROTATE_INTERVAL,
        backupCount=LogConfig.BACKUP_COUNT,
        encoding="utf-8"
    )
    fh.setFormatter(formatter)
    logger.addHandler(fh)

    logger.propagate = False
    return logger


logger = get_logger()


# ---------- Middleware ----------
async def logging_middleware(request: Request, call_next):
    start = time.time()
    logger.info(f"--> {request.method} {request.url.path}")

    try:
        response: Response = await call_next(request)
    except Exception as ex:
        logger.exception(f"Exception occurred: {ex}")
        raise

    process_time = round((time.time() - start) * 1000, 2)
    logger.info(f"<-- {response.status_code} {request.method} {request.url.path} ({process_time}ms)")

    return response
