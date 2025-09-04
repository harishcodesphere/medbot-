#!/usr/bin/env python3
"""
Script to recreate the database with new communication models.
"""
import os
import sys
from pathlib import Path

# Add the app directory to the Python path
sys.path.append(str(Path(__file__).parent / "app"))

from database import engine, Base
from models import Patient, Staff, TriageRecord, ChatRoom, Message, FileUpload

def recreate_database():
    """Recreate the database with all models"""
    print("🗑️  Dropping all existing tables...")
    Base.metadata.drop_all(bind=engine)
    
    print("🏗️  Creating new tables...")
    Base.metadata.create_all(bind=engine)
    
    print("✅ Database recreated successfully!")
    print("📋 New tables created:")
    print("   - patients")
    print("   - staff")
    print("   - triage_records")
    print("   - chat_rooms")
    print("   - messages")
    print("   - file_uploads")

if __name__ == "__main__":
    try:
        recreate_database()
        print("\n🎉 Database is ready! You can now:")
        print("   1. Run seed_data.py to populate with sample data")
        print("   2. Start the backend server")
        print("   3. Test the communication features")
    except Exception as e:
        print(f"❌ Error recreating database: {e}")
        sys.exit(1)

