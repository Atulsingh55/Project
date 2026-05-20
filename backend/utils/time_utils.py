import pytz
from datetime import datetime

def get_ist_now():
    """Returns the current datetime in Indian Standard Time (IST)."""
    ist = pytz.timezone('Asia/Kolkata')
    return datetime.now(ist)

def get_ist_date():
    """Returns the current date in IST."""
    return get_ist_now().date()

def get_ist_time():
    """Returns the current time in IST."""
    return get_ist_now().time()
