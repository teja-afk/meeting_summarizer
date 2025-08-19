from fastapi import APIRouter, UploadFile, File, HTTPException, BackgroundTasks
from fastapi.responses import JSONResponse
import os
import tempfile
import logging
from typing import Dict, Any
from ..services.transcription_service import TranscriptionService
from ..services.summarization_service import SummarizationService

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/transcription", tags=["transcription"])

transcription_service = TranscriptionService()
summarization_service = SummarizationService()

@router.post("/transcribe")
async def transcribe_audio(
    file: UploadFile = File(...),
    language: str = "en",
    use_openai: bool = False
) -> Dict[str, Any]:
    """
    Transcribe an audio file
    """
    try:
        # Validate file type
        if not file.content_type.startswith("audio/"):
            raise HTTPException(status_code=400, detail="File must be an audio file")
        
        # Save uploaded file temporarily
        with tempfile.NamedTemporaryFile(delete=False, suffix=f".{file.filename.split('.')[-1]}") as temp_file:
            content = await file.read()
            temp_file.write(content)
            temp_file_path = temp_file.name
        
        try:
            # Transcribe audio
            if use_openai:
                result = await transcription_service.transcribe_with_openai(temp_file_path, language)
            else:
                result = await transcription_service.transcribe_audio(temp_file_path, language)
            
            if not result["success"]:
                raise HTTPException(status_code=500, detail=result["error"])
            
            return JSONResponse(content=result)
            
        finally:
            # Clean up temporary file
            if os.path.exists(temp_file_path):
                os.unlink(temp_file_path)
                
    except Exception as e:
        logger.error(f"Transcription endpoint error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/transcribe-and-summarize")
async def transcribe_and_summarize(
    file: UploadFile = File(...),
    meeting_title: str = "",
    language: str = "en",
    use_openai: bool = True
) -> Dict[str, Any]:
    """
    Transcribe audio and generate a comprehensive summary
    """
    try:
        # Validate file type
        if not file.content_type.startswith("audio/"):
            raise HTTPException(status_code=400, detail="File must be an audio file")
        
        # Save uploaded file temporarily
        with tempfile.NamedTemporaryFile(delete=False, suffix=f".{file.filename.split('.')[-1]}") as temp_file:
            content = await file.read()
            temp_file.write(content)
            temp_file_path = temp_file.name
        
        try:
            # Transcribe audio
            if use_openai:
                transcription_result = await transcription_service.transcribe_with_openai(temp_file_path, language)
            else:
                transcription_result = await transcription_service.transcribe_audio(temp_file_path, language)
            
            if not transcription_result["success"]:
                raise HTTPException(status_code=500, detail=transcription_result["error"])
            
            # Generate summary
            summary_result = await summarization_service.generate_summary(
                transcription_result["transcript"],
                meeting_title
            )
            
            if not summary_result["success"]:
                raise HTTPException(status_code=500, detail=summary_result["error"])
            
            # Extract action items
            action_items_result = await summarization_service.extract_action_items(
                transcription_result["transcript"]
            )
            
            # Analyze sentiment
            sentiment_result = await summarization_service.analyze_sentiment(
                transcription_result["transcript"]
            )
            
            return JSONResponse(content={
                "success": True,
                "transcription": transcription_result,
                "summary": summary_result["summary"],
                "action_items": action_items_result.get("action_items", []),
                "sentiment": sentiment_result.get("sentiment", {}),
                "meeting_title": meeting_title
            })
            
        finally:
            # Clean up temporary file
            if os.path.exists(temp_file_path):
                os.unlink(temp_file_path)
                
    except Exception as e:
        logger.error(f"Transcribe and summarize endpoint error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/speaker-diarization")
async def get_speaker_diarization(
    file: UploadFile = File(...)
) -> Dict[str, Any]:
    """
    Perform speaker diarization on audio file
    """
    try:
        # Validate file type
        if not file.content_type.startswith("audio/"):
            raise HTTPException(status_code=400, detail="File must be an audio file")
        
        # Save uploaded file temporarily
        with tempfile.NamedTemporaryFile(delete=False, suffix=f".{file.filename.split('.')[-1]}") as temp_file:
            content = await file.read()
            temp_file.write(content)
            temp_file_path = temp_file.name
        
        try:
            result = await transcription_service.get_speaker_diarization(temp_file_path)
            
            if not result["success"]:
                raise HTTPException(status_code=500, detail=result["error"])
            
            return JSONResponse(content=result)
            
        finally:
            # Clean up temporary file
            if os.path.exists(temp_file_path):
                os.unlink(temp_file_path)
                
    except Exception as e:
        logger.error(f"Speaker diarization endpoint error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))
