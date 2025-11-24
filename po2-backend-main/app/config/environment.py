import os
from dotenv import load_dotenv
from typing import Any, Dict

_env_loaded = False
_env_vars: Dict[str, Any] = {}

def _load_env():
    global _env_loaded, _env_vars
    if not _env_loaded:
        env_file = ".env"
        if os.path.exists(env_file):
            load_dotenv(env_file)
        _env_vars = dict(os.environ)
        _env_loaded = True
        print("[ENV] Environment variables loaded.")

def get(key: str, default: Any = None) -> Any:
    """Get a specific environment variable."""
    _load_env()
    return _env_vars.get(key, default)

def load() -> Dict[str, Any]:
    """Get all environment variables as a dictionary."""
    _load_env()
    return _env_vars.copy()
