import os
import uuid

from configuration import settings
from fastapi import HTTPException
from google.cloud import storage
from google.oauth2 import service_account
from google.auth import default as google_auth_default

# Load credentials from service account JSON
SERVICE_ACCOUNT_PATH = settings.GOOGLE_APPLICATION_CREDENTIALS

# Initialize credentials - handle missing files gracefully
credentials = None

def get_credentials():
    """Get Google Cloud credentials, with fallback to Application Default Credentials."""
    global credentials
    if credentials is not None:
        return credentials
    
    # Check if SERVICE_ACCOUNT_PATH is a placeholder or doesn't exist
    if SERVICE_ACCOUNT_PATH and os.path.exists(SERVICE_ACCOUNT_PATH):
        # Check if it's not a placeholder path
        if not SERVICE_ACCOUNT_PATH.startswith('/path/to/'):
            try:
                credentials = service_account.Credentials.from_service_account_file(
                    SERVICE_ACCOUNT_PATH
                )
                return credentials
            except Exception as e:
                print(f"Warning: Failed to load credentials from {SERVICE_ACCOUNT_PATH}: {e}")
                print("Falling back to Application Default Credentials...")
    
    # Fall back to Application Default Credentials (ADC)
    # This will use environment variable GOOGLE_APPLICATION_CREDENTIALS or
    # gcloud auth application-default login credentials
    try:
        credentials, _ = google_auth_default()
        return credentials
    except Exception as e:
        print(f"Warning: Failed to load Application Default Credentials: {e}")
        # Return None - functions will need to handle this
        return None




def upload_file(
    file,
    filename: str,
    client_id: str | None = None,
    user_id: str | None = None,
    project_name: str | None = None,
    bucket_name="po2-dev",
):
    try:
        # Extract base name and extension
        file_base_name, ext = os.path.splitext(filename)

        # Generate a UUID
        unique_id = str(uuid.uuid4())

        # Create the desired folder structure
        destination_blob_name = f"{client_id}/{user_id}/{project_name}/{file_base_name}/{file_base_name}_{unique_id}{ext}"

        # Initialize GCS client
        creds = get_credentials()
        if creds is None:
            raise HTTPException(
                status_code=500,
                detail="Google Cloud credentials not configured. Please set GOOGLE_APPLICATION_CREDENTIALS or use Application Default Credentials.",
            )
        storage_client = storage.Client(credentials=creds)
        bucket = storage_client.bucket(bucket_name)
        blob = bucket.blob(destination_blob_name)

        # Upload the file
        blob.upload_from_file(file.file, content_type="application/pdf")


        # Construct the public URL
        file_url = (
            f"https://storage.googleapis.com/{bucket_name}/{destination_blob_name}"
        )

        return file_url

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to upload file to GCP: {str(e)}",
        )

def download_file(gcs_path: str, local_path: str, bucket_name="po2-dev"):
    """
    Downloads a file from Google Cloud Storage.

    Args:
        gcs_path: The full GCS path of the file (e.g., client_id/user_id/project_name/filename/filename_uuid.ext).
        local_path: The local file path where the file should be saved.
        bucket_name: The name of the GCS bucket.
    """
    try:
        creds = get_credentials()
        if creds is None:
            raise HTTPException(
                status_code=500,
                detail="Google Cloud credentials not configured. Please set GOOGLE_APPLICATION_CREDENTIALS or use Application Default Credentials.",
            )
        storage_client = storage.Client(credentials=creds)
        bucket = storage_client.bucket(bucket_name)
        blob = bucket.blob(gcs_path) # gcs_path should be the blob name

        # Ensure the local directory exists
        os.makedirs(os.path.dirname(local_path), exist_ok=True)

        blob.download_to_filename(local_path)
        print(f"File {gcs_path} downloaded to {local_path}")
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to download file from GCP: {str(e)}",
        )

def generate_signed_url(bucket_obj, blob_path: str, expiration_minutes=60) -> str:
    from datetime import timedelta
    blob = bucket_obj.blob(blob_path)
    url = blob.generate_signed_url(
        version="v4",
        expiration=timedelta(minutes=expiration_minutes),
        method="GET"
    )
    return url

