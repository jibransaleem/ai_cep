from fastapi import FastAPI, APIRouter
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone
from eight_queens import (
    HillClimbingSolver,
    CSPBacktrackingSolver,
    CSPEnhancedSolver,
    compare_algorithms,
    EightQueens
)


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


# Define Models
class StatusCheck(BaseModel):
    model_config = ConfigDict(extra="ignore")  # Ignore MongoDB's _id field
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class StatusCheckCreate(BaseModel):
    client_name: str

# 8-Queens Models
class SolveRequest(BaseModel):
    board_size: int = Field(default=8, ge=4, le=12)
    initial_state: Optional[List[int]] = None
    max_restarts: int = Field(default=50, ge=1, le=200)
    max_iterations: int = Field(default=500, ge=100, le=2000)

class CompareRequest(BaseModel):
    board_size: int = Field(default=8, ge=4, le=12)
    initial_state: Optional[List[int]] = None
    max_restarts: int = Field(default=50, ge=1, le=200)

# Add your routes to the router instead of directly to app
@api_router.get("/")
async def root():
    return {"message": "Hello World"}

@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate):
    status_dict = input.model_dump()
    status_obj = StatusCheck(**status_dict)
    
    # Convert to dict and serialize datetime to ISO string for MongoDB
    doc = status_obj.model_dump()
    doc['timestamp'] = doc['timestamp'].isoformat()
    
    _ = await db.status_checks.insert_one(doc)
    return status_obj

@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks():
    # Exclude MongoDB's _id field from the query results
    status_checks = await db.status_checks.find({}, {"_id": 0}).to_list(1000)
    
    # Convert ISO string timestamps back to datetime objects
    for check in status_checks:
        if isinstance(check['timestamp'], str):
            check['timestamp'] = datetime.fromisoformat(check['timestamp'])
    
    return status_checks

# 8-Queens Endpoints
@api_router.post("/solve/hill-climbing")
async def solve_hill_climbing(request: SolveRequest):
    """Solve using Hill Climbing with Random Restart."""
    solver = HillClimbingSolver(
        n=request.board_size,
        max_restarts=request.max_restarts,
        max_iterations=request.max_iterations
    )
    result = solver.solve(request.initial_state)
    return result

@api_router.post("/solve/csp-backtracking")
async def solve_csp_backtracking(request: SolveRequest):
    """Solve using CSP Backtracking."""
    solver = CSPBacktrackingSolver(n=request.board_size)
    result = solver.solve(request.initial_state)
    return result

@api_router.post("/solve/csp-enhanced")
async def solve_csp_enhanced(request: SolveRequest):
    """Solve using Enhanced CSP (Forward Checking + MRV)."""
    solver = CSPEnhancedSolver(n=request.board_size)
    result = solver.solve(request.initial_state)
    return result

@api_router.post("/solve/compare")
async def solve_compare(request: CompareRequest):
    """Compare all three algorithms."""
    result = compare_algorithms(
        board_size=request.board_size,
        max_restarts=request.max_restarts,
        initial_state=request.initial_state
    )
    return result

@api_router.get("/generate-random-state/{board_size}")
async def generate_random_state(board_size: int = 8):
    """Generate a random initial state."""
    solver = EightQueens(n=board_size)
    state = solver.generate_random_state()
    attacks = solver.count_attacks(state)
    return {
        "state": state,
        "attacks": attacks,
        "board_size": board_size
    }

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