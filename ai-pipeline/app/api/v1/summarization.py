from fastapi import APIRouter, HTTPException
from fastapi.responses import JSONResponse
from typing import Dict, Any
from ...services.summarization_service import SummarizationService

router = APIRouter()

summarization_service = SummarizationService()

@router.post("/summarize")
async def summarize(body: Dict[str, Any]) -> Dict[str, Any]:
    try:
        transcript = body.get("transcript", "")
        meeting_title = body.get("meeting_title", "")
        if not transcript:
            raise HTTPException(status_code=400, detail="'transcript' is required")
        result = await summarization_service.generate_summary(transcript, meeting_title)
        if not result.get("success"):
            raise HTTPException(status_code=500, detail=result.get("error", "Summarization failed"))
        return JSONResponse(content=result)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/custom-prompt")
async def custom_prompt(body: Dict[str, Any]) -> Dict[str, Any]:
    try:
        transcript = body.get("transcript", "")
        prompt = body.get("prompt", "")
        if not transcript or not prompt:
            raise HTTPException(status_code=400, detail="'transcript' and 'prompt' are required")
        result = await summarization_service.process_custom_prompt(transcript, prompt)
        if not result.get("success"):
            raise HTTPException(status_code=500, detail=result.get("error", "Processing failed"))
        return JSONResponse(content=result)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/topics")
async def topics(body: Dict[str, Any]) -> Dict[str, Any]:
    try:
        transcript = body.get("transcript", "")
        if not transcript:
            raise HTTPException(status_code=400, detail="'transcript' is required")
        result = await summarization_service.extract_key_topics(transcript)
        if not result.get("success"):
            raise HTTPException(status_code=500, detail=result.get("error", "Topic extraction failed"))
        return JSONResponse(content=result)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/decisions")
async def decisions(body: Dict[str, Any]) -> Dict[str, Any]:
    try:
        transcript = body.get("transcript", "")
        if not transcript:
            raise HTTPException(status_code=400, detail="'transcript' is required")
        result = await summarization_service.extract_decisions(transcript)
        if not result.get("success"):
            raise HTTPException(status_code=500, detail=result.get("error", "Decision extraction failed"))
        return JSONResponse(content=result)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/sentiment")
async def sentiment(body: Dict[str, Any]) -> Dict[str, Any]:
    try:
        transcript = body.get("transcript", "")
        if not transcript:
            raise HTTPException(status_code=400, detail="'transcript' is required")
        result = await summarization_service.analyze_sentiment(transcript)
        if not result.get("success"):
            raise HTTPException(status_code=500, detail=result.get("error", "Sentiment analysis failed"))
        return JSONResponse(content=result)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/engagement")
async def engagement(body: Dict[str, Any]) -> Dict[str, Any]:
    try:
        transcript = body.get("transcript", "")
        meeting_duration = body.get("meeting_duration")
        if not transcript:
            raise HTTPException(status_code=400, detail="'transcript' is required")
        result = await summarization_service.analyze_meeting_effectiveness(transcript, meeting_duration)
        if not result.get("success"):
            raise HTTPException(status_code=500, detail=result.get("error", "Engagement analysis failed"))
        return JSONResponse(content=result)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


