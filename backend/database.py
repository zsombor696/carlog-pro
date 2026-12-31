import os
from dotenv import load_dotenv
from supabase import create_client, Client

# Betölti a .env fájl tartalmát
load_dotenv()

url: str = os.environ.get("SUPABASE_URL")
key: str = os.environ.get("SUPABASE_KEY")
service_role_key: str = os.environ.get("SUPABASE_SERVICE_ROLE_KEY")

# Létrehozza a kapcsolatot a Supabase-zel
supabase: Client = create_client(url, key)
supabase_admin: Client = create_client(url, service_role_key)