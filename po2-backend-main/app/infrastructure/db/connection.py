import sys
import time

from config import environment
from pymongo import MongoClient


class MongoConnection:
    _instance = None
    _client = None
    _db = None

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super(MongoConnection, cls).__new__(cls)
        return cls._instance

    def initialize_connection(self):
        mongo_uri = environment.get("MONGO_URI")
        mongo_db_name = environment.get("MONGO_DB_NAME")

        if not mongo_uri or not mongo_db_name:
            print(
                "MongoDB URI or database name is not defined in environment variables."
            )
            sys.exit(1)

        try:
            self._client = MongoClient(mongo_uri)
            self._client.admin.command("ismaster")
            self._db = self._client[mongo_db_name]
            print("MongoDB connected successfully.")
        except Exception as e:
            print(f"MongoDB connection failed: {e}")
            raise

    def get_db(self):
        if self._db is None:
            print(
                "Database connection not initialized. Call initialize_connection() first."
            )
            sys.exit(1)
        return self._db


def connect_db(retries=3, delay=5):
    """Connects to MongoDB with retries."""
    mongo_connection = MongoConnection()
    for i in range(retries):
        try:
            mongo_connection.initialize_connection()
            return mongo_connection.get_db()  # Return the database connection
        except Exception as e:
            print(f"Attempt {i+1} of {retries} failed: {e}")
            if i < retries - 1:
                print(f"Retrying in {delay} seconds...")
                time.sleep(delay)
            else:
                print("All retry attempts failed. Exiting.")
                sys.exit(1)


def get_db_connection():
    """Returns the MongoDB database connection."""
    return MongoConnection().get_db()
