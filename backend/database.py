import os
from supabase import create_client, Client
from dotenv import load_dotenv

load_dotenv(dotenv_path=os.path.join(os.path.dirname(os.path.abspath(__file__)), ".env"))

SUPABASE_URL = os.getenv("SUPABASE_URL", "https://pchpvvkrydzzqfccqxaa.supabase.co")
SUPABASE_KEY = os.getenv("SUPABASE_ANON_KEY", "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBjaHB2dmtyeWR6enFmY2NxeGFhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzI3MzAyMTksImV4cCI6MjA4ODMwNjIxOX0.QnCm0oLatHBTF-0HY8I86yfFqrpSJJXcVJvBUaqbUcs")

supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)