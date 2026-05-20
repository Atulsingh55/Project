import os
from pathlib import Path
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent

# Load .env if exists
env_path = BASE_DIR / '.env'
if env_path.exists():
    load_dotenv(dotenv_path=env_path)

# Secret key for Flask sessions
SECRET_KEY = os.getenv('SECRET_KEY', 'change-me-please')

# Database URI – default to SQLite file in database folder
DB_PATH = os.getenv('DB_PATH', str(BASE_DIR / 'database' / 'attendance.db'))
SQLALCHEMY_DATABASE_URI = f'sqlite:///{DB_PATH}'

# Email settings (optional)
MAIL_SERVER = os.getenv('MAIL_SERVER', '')
MAIL_PORT = int(os.getenv('MAIL_PORT', '587'))
MAIL_USERNAME = os.getenv('MAIL_USERNAME', '')
MAIL_PASSWORD = os.getenv('MAIL_PASSWORD', '')
MAIL_USE_TLS = os.getenv('MAIL_USE_TLS', 'true').lower() == 'true'
MAIL_USE_SSL = os.getenv('MAIL_USE_SSL', 'false').lower() == 'true'
