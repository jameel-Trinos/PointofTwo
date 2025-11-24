from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from config import environment
from infrastructure.db import connection as db_connection
from infrastructure.gcp import connection as gcp_connection
from routers.router import get_base_router

# Initialize connections
db_connection.connect_db()
gcp_connection.connect_GCP()


# Initialize FastAPI app
app = FastAPI(title="Power of Two")

# CORS Policy Middleware
origins_str = environment.get("ALLOWED_ORIGINS", "*")
if not origins_str or origins_str == "*":
    allow_origins = ["*"]
else:
    allow_origins = [o.strip() for o in origins_str.split(",") if o.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allow_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(get_base_router())
