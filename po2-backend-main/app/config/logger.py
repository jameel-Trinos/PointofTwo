import logging
import sys
import os
from pythonjsonlogger import jsonlogger


class JsonFormatter(jsonlogger.JsonFormatter):
    def add_fields(self, log_record, record, message_dict):
        super().add_fields(log_record, record, message_dict)
        if not log_record.get('timestamp'):
            log_record['timestamp'] = record.created
        if not log_record.get('level'):
            log_record['level'] = record.levelname
        log_record['module'] = record.module
        log_record['function'] = record.funcName
        log_record['line'] = record.lineno


def get_logger(name: str = "app"):
    logger = logging.getLogger(name)
    if logger.handlers:
        return logger  # Avoid duplicate handlers

    logger.setLevel(logging.INFO) # Set default level to INFO

    # Console handler
    console_handler = logging.StreamHandler(sys.stdout)
    formatter = JsonFormatter('%(timestamp)s %(level)s %(levelname)s %(module)s %(function)s %(line)s %(message)s')
    console_handler.setFormatter(formatter)
    logger.addHandler(console_handler)

    # File handler
    log_dir = "logs" # Relative to 'app' directory if running from there
    os.makedirs(log_dir, exist_ok=True)
    file_handler = logging.FileHandler(os.path.join(log_dir, "application.log"))
    file_handler.setLevel(logging.INFO) # File logs also INFO
    file_handler.setFormatter(formatter)
    logger.addHandler(file_handler)

    logger.propagate = False # Prevent logs from going to root logger

    return logger
