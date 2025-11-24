import os
from google.cloud import storage

class GCPConnection:
    _instance = None
    _storage_client = None
    _credentials_path = None

    def __new__(cls, credentials_path: str = None):
        if cls._instance is None:
            cls._instance = super(GCPConnection, cls).__new__(cls)
            if credentials_path:
                cls._credentials_path = credentials_path
                cls._instance.initialize_connection()
        return cls._instance

    def initialize_connection(self):
        """
        Connects to Google Cloud Storage using the provided credentials.
        """
        try:
            os.environ["GOOGLE_APPLICATION_CREDENTIALS"] = self._credentials_path
            self._storage_client = storage.Client()
            print("Connected to Google Cloud Storage.")
        except Exception as e:
            print(f"Error connecting to Google Cloud Storage: {e}")
            raise

    def get_storage_client(self):
        """
        Returns the Google Cloud Storage client instance.
        """
        if self._storage_client is None:
            print("Storage client not initialized. Call initialize_connection() first.")
            raise Exception("Storage client not initialized.")
        return self._storage_client

    def upload_document(self, bucket_name: str, source_file_path: str, destination_blob_name: str):
        """
        Uploads a document to the specified Google Cloud Storage bucket.

        Args:
            bucket_name (str): The name of the GCS bucket.
            source_file_path (str): The local path to the file to upload.
            destination_blob_name (str): The name of the blob (object) in the bucket.
        """
        try:
            bucket = self.get_storage_client().bucket(bucket_name)
            blob = bucket.blob(destination_blob_name)
            blob.upload_from_filename(source_file_path)

            print(f"File {source_file_path} uploaded to gs://{bucket_name}/{destination_blob_name}")
        except Exception as e:
            print(f"Error uploading document: {e}")
            raise

def connect_GCP(credentials_path: str = None):
    """
    Connects to Google Cloud Storage and returns the connection instance.

    Args:
        credentials_path (str): Path to the Google Cloud service account key file.
    """
    try:
        conn = GCPConnection(credentials_path)
        if credentials_path:
            conn.initialize_connection()
        print("GCP connection established.")
    except Exception as e:
        print(f"Failed to establish GCP connection: {e}")
        os._exit(1)
        

def upload_document_to_gcs(bucket_name: str, source_file_path: str, destination_blob_name: str, credentials_path: str = None):
    """
    Uploads a document to Google Cloud Storage.

    Args:
        bucket_name (str): The name of the GCS bucket.
        source_file_path (str): The local path to the file to upload.
        destination_blob_name (str): The name of the blob (object) in the bucket.
        credentials_path (str): Path to the Google Cloud service account key file.
    """
    gcp_connection = connectGCP(credentials_path)
    gcp_connection.upload_document(bucket_name, source_file_path, destination_blob_name)
    
