from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase
from config import settings
import logging

logger = logging.getLogger(__name__)

# Global MongoDB client and database instances
_client: AsyncIOMotorClient | None = None
_database: AsyncIOMotorDatabase | None = None


async def connect_to_mongo():
    """Connect to MongoDB Atlas."""
    global _client, _database
    
    try:
        logger.info("Connecting to MongoDB Atlas...")
        _client = AsyncIOMotorClient(settings.MONGODB_URI)
        
        # Extract database name from URI or use default
        # MongoDB URI format: mongodb+srv://user:pass@cluster.mongodb.net/database_name
        db_name = settings.MONGODB_URI.split("/")[-1].split("?")[0]
        if not db_name:
            db_name = "fleet_db"
        
        _database = _client[db_name]
        
        # Verify connection with a ping
        await _database.command("ping")
        logger.info(f"Successfully connected to MongoDB database: {db_name}")
        
    except Exception as e:
        logger.error(f"Failed to connect to MongoDB: {e}")
        raise


async def close_mongo_connection():
    """Close MongoDB connection."""
    global _client
    
    if _client:
        logger.info("Closing MongoDB connection...")
        _client.close()
        logger.info("MongoDB connection closed")


def get_database() -> AsyncIOMotorDatabase:
    """Get the MongoDB database instance."""
    if _database is None:
        raise RuntimeError("Database not initialized. Call connect_to_mongo() first.")
    return _database


def get_collection(collection_name: str):
    """Get a MongoDB collection by name."""
    db = get_database()
    return db[collection_name]