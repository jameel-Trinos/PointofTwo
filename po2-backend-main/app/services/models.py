import os
import vertexai
from google.oauth2 import service_account
from vertexai.preview.generative_models import GenerativeModel
from configuration import settings

# Vertex AI configuration from environment variables or centralized settings
CREDENTIALS_PATH = settings.GOOGLE_APPLICATION_CREDENTIALS
PROJECT_ID = os.getenv("PROJECT_ID", "po2-cloud")
REGION = os.getenv("REGION", "us-central1")

# Load credentials using the resolved path
credentials = service_account.Credentials.from_service_account_file(CREDENTIALS_PATH)
vertexai.init(project=PROJECT_ID, location=REGION, credentials=credentials)

# Generation configurations
review_config = {"temperature": 0.0, "top_p": 0.15, "top_k": 6}
synthesis_config = {"temperature": 0.2, "top_p": 0.2, "top_k": 10}
disclosure_config = {"temperature": 0.0, "top_p": 0.1, "top_k": 6}

# Model names
REVIEW_MODEL_NAME = "gemini-2.5-flash"
SYNTH_MODEL_NAME = "gemini-2.5-flash"
TYPO_MODEL_NAME = "gemini-2.5-flash"
DISCLOSURE_MODEL_NAME = "gemini-2.5-flash"

# Export models
review_model = GenerativeModel(REVIEW_MODEL_NAME, generation_config=review_config)
synthesis_model = GenerativeModel(SYNTH_MODEL_NAME, generation_config=synthesis_config)
typo_model = GenerativeModel(TYPO_MODEL_NAME, generation_config=review_config)
disclosure_model = GenerativeModel(DISCLOSURE_MODEL_NAME, generation_config=disclosure_config)
