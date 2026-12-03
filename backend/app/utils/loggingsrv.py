# app/utils/loggingsrv.py

from logging import Logger

class LoggingService:

    def __init__(self, log: Logger):
        self.log = log

    def info(self, msg):
        self.log.info(msg)

    def error(self, msg, exc: Exception = None):
        if exc:
            self.log.exception(msg)
        else:
            self.log.error(msg)

    def warn(self, msg):
        self.log.warning(msg)

    def debug(self, msg):
        self.log.debug(msg)

    def success(self, msg):
        self.log.info(f"✔ SUCCESS: {msg}")

    def failed(self, msg):
        self.log.error(f"❌ FAILED: {msg}")
