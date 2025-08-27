from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
import uuid
from datetime import datetime, timezone, date as Date

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Helper functions for MongoDB serialization
def prepare_for_mongo(data):
    if isinstance(data.get('date'), Date):
        data['date'] = data['date'].isoformat()
    if isinstance(data.get('created_at'), datetime):
        data['created_at'] = data['created_at'].isoformat()
    return data

def parse_from_mongo(item):
    if isinstance(item.get('date'), str):
        item['date'] = datetime.fromisoformat(item['date']).date()
    if isinstance(item.get('created_at'), str):
        item['created_at'] = datetime.fromisoformat(item['created_at'])
    return item

# Pydantic Models
class JournalEntry(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    content: str
    mood_score: Optional[int] = None  # 1-10 scale
    mood_emoji: Optional[str] = None
    date: Date = Field(default_factory=Date.today)
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class JournalEntryCreate(BaseModel):
    title: str
    content: str
    mood_score: Optional[int] = None
    mood_emoji: Optional[str] = None

class MoodEntry(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    mood_score: int  # 1-10 scale
    mood_emoji: str
    notes: Optional[str] = None
    date: Date = Field(default_factory=Date.today)
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class MoodEntryCreate(BaseModel):
    mood_score: int
    mood_emoji: str
    notes: Optional[str] = None

# Journal Entry Routes
@api_router.post("/journal", response_model=JournalEntry)
async def create_journal_entry(entry: JournalEntryCreate):
    journal_dict = entry.dict()
    journal_obj = JournalEntry(**journal_dict)
    journal_data = prepare_for_mongo(journal_obj.dict())
    await db.journal_entries.insert_one(journal_data)
    return journal_obj

@api_router.get("/journal", response_model=List[JournalEntry])
async def get_journal_entries():
    entries = await db.journal_entries.find().sort("created_at", -1).to_list(100)
    parsed_entries = [parse_from_mongo(entry) for entry in entries]
    return [JournalEntry(**entry) for entry in parsed_entries]

@api_router.get("/journal/{entry_id}", response_model=JournalEntry)
async def get_journal_entry(entry_id: str):
    entry = await db.journal_entries.find_one({"id": entry_id})
    if not entry:
        raise HTTPException(status_code=404, detail="Journal entry not found")
    parsed_entry = parse_from_mongo(entry)
    return JournalEntry(**parsed_entry)

@api_router.put("/journal/{entry_id}", response_model=JournalEntry)
async def update_journal_entry(entry_id: str, entry_update: JournalEntryCreate):
    existing_entry = await db.journal_entries.find_one({"id": entry_id})
    if not existing_entry:
        raise HTTPException(status_code=404, detail="Journal entry not found")
    
    update_data = entry_update.dict()
    update_data['created_at'] = existing_entry['created_at']
    update_data['date'] = existing_entry['date']
    update_data['id'] = entry_id
    
    journal_obj = JournalEntry(**update_data)
    journal_data = prepare_for_mongo(journal_obj.dict())
    
    await db.journal_entries.update_one(
        {"id": entry_id}, 
        {"$set": journal_data}
    )
    return journal_obj

@api_router.delete("/journal/{entry_id}")
async def delete_journal_entry(entry_id: str):
    result = await db.journal_entries.delete_one({"id": entry_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Journal entry not found")
    return {"message": "Journal entry deleted successfully"}

# Mood Entry Routes
@api_router.post("/mood", response_model=MoodEntry)
async def create_mood_entry(mood: MoodEntryCreate):
    mood_dict = mood.dict()
    mood_obj = MoodEntry(**mood_dict)
    mood_data = prepare_for_mongo(mood_obj.dict())
    await db.mood_entries.insert_one(mood_data)
    return mood_obj

@api_router.get("/mood", response_model=List[MoodEntry])
async def get_mood_entries():
    moods = await db.mood_entries.find().sort("date", -1).to_list(100)
    parsed_moods = [parse_from_mongo(mood) for mood in moods]
    return [MoodEntry(**mood) for mood in parsed_moods]

@api_router.get("/mood/today", response_model=Optional[MoodEntry])
async def get_today_mood():
    today = Date.today().isoformat()
    mood = await db.mood_entries.find_one({"date": today})
    if not mood:
        return None
    parsed_mood = parse_from_mongo(mood)
    return MoodEntry(**parsed_mood)

# Health check routes
@api_router.get("/")
async def root():
    return {"message": "Mental Health Companion API"}

@api_router.get("/health")
async def health_check():
    return {"status": "healthy", "timestamp": datetime.now(timezone.utc)}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()