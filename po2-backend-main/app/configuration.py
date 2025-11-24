import os

from dotenv import load_dotenv

load_dotenv()  # Load environment variables from .env file


# Resolve project base directory (the directory containing this file)
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

# Default path to the bundled service account key, if env var is not set
DEFAULT_SERVICE_ACCOUNT_PATH = os.path.join(
    BASE_DIR, "config", "service_account_key.json"
)


class Settings:
    # Path to service account JSON. Use env var if provided, otherwise fall back to the local key file.
    # Also check if the env var is a placeholder path and fall back to default if so.
    _google_creds_env = os.getenv("GOOGLE_APPLICATION_CREDENTIALS")
    if _google_creds_env and not _google_creds_env.startswith('/path/to/') and os.path.exists(_google_creds_env):
        GOOGLE_APPLICATION_CREDENTIALS = _google_creds_env
    else:
        GOOGLE_APPLICATION_CREDENTIALS = DEFAULT_SERVICE_ACCOUNT_PATH
    GCS_BUCKET_NAME = os.getenv("BUCKET_NAME")  # your GCS bucket name
    MONGO_URI = os.getenv("MONGO_URI")  # your MongoDB connection string
    DISCLOSURE_EXCEL_PATH = os.getenv(
        "DISCLOSURE_EXCEL_PATH", "app/data/Disclosure Library_TEMPLATE_DRAFT.xlsx"
    )


settings = Settings()
