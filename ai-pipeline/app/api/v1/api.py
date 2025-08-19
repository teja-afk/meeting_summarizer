from fastapi import APIRouter
from .transcription import router as transcription_router
from .summarization import router as summarization_router

api_router = APIRouter()

# Include all routers
api_router.include_router(transcription_router, prefix="/transcription", tags=["transcription"])
api_router.include_router(summarization_router, tags=["summarization"])
