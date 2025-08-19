from fastapi import APIRouter, UploadFile, File, HTTPException, BackgroundTasks
from fastapi.responses import JSONResponse
import os
import tempfile
import logging
from typing import Dict, Any
import base64
import requests
from ...services.transcription_service import TranscriptionService
from ...services.summarization_service import SummarizationService

logger = logging.getLogger(__name__)
router = APIRouter()

transcription_service = TranscriptionService()
summarization_service = SummarizationService()
CHUNK_BUFFERS: Dict[str, bytearray] = {}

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
        # Validate file type (allow audio and video)
        if not (file.content_type.startswith("audio/") or file.content_type.startswith("video/")):
            raise HTTPException(status_code=400, detail="File must be an audio or video file")
        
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

@router.post("/stream")
async def stream_chunk(body: Dict[str, Any]) -> Dict[str, Any]:
    """
    Accept a base64-encoded audio chunk and return a partial transcript.
    This is a best-effort streaming simulation using Whisper on short chunks.
    """
    try:
        meeting_id = body.get("meeting_id") or body.get("meetingId")
        audio_b64 = body.get("audio_base64") or body.get("audioData")
        language = body.get("language", "en")
        if not meeting_id or not audio_b64:
            raise HTTPException(status_code=400, detail="'meeting_id' and 'audio_base64' are required")

        # Decode chunk
        try:
            audio_bytes = base64.b64decode(audio_b64)
        except Exception:
            raise HTTPException(status_code=400, detail="Invalid base64 audio")

        # Write to temp file and transcribe
        import tempfile, os
        with tempfile.NamedTemporaryFile(delete=False, suffix=".webm") as temp_file:
            temp_file.write(audio_bytes)
            temp_path = temp_file.name

        try:
            result = await transcription_service.transcribe_audio(temp_path, language)
            if not result.get("success"):
                raise HTTPException(status_code=500, detail=result.get("error", "Transcription failed"))
            # Collapse to text; return first segment timing if present
            text = (result.get("transcript") or "").strip()
            segs = result.get("segments") or []
            start = segs[0]["start"] if segs else 0
            end = segs[-1]["end"] if segs else 0
            return JSONResponse(content={
                "success": True,
                "transcript": text,
                "start": start,
                "end": end,
            })
        finally:
            try:
                os.unlink(temp_path)
            except Exception:
                pass
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Stream chunk error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/transcribe-url")
async def transcribe_audio_url(body: Dict[str, Any]) -> Dict[str, Any]:
    """
    Transcribe an audio file from a URL
    """
    try:
        audio_url = body.get("audio_url")
        language = body.get("language", "en")
        use_openai = body.get("use_openai", False)
        if not audio_url:
            raise HTTPException(status_code=400, detail="'audio_url' is required")
        with tempfile.NamedTemporaryFile(delete=False, suffix=".audio") as temp_file:
            r = requests.get(audio_url, stream=True, timeout=60)
            r.raise_for_status()
            for chunk in r.iter_content(chunk_size=8192):
                if chunk:
                    temp_file.write(chunk)
            temp_file_path = temp_file.name
        try:
            if use_openai:
                result = await transcription_service.transcribe_with_openai(temp_file_path, language)
            else:
                result = await transcription_service.transcribe_audio(temp_file_path, language)
            if not result["success"]:
                raise HTTPException(status_code=500, detail=result["error"])
            return JSONResponse(content=result)
        finally:
            if os.path.exists(temp_file_path):
                os.unlink(temp_file_path)
    except Exception as e:
        logger.error(f"Transcription URL endpoint error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/transcribe-and-summarize-url")
async def transcribe_and_summarize_url(body: Dict[str, Any]) -> Dict[str, Any]:
    """
    Transcribe an audio file from a URL and generate a summary
    """
    try:
        audio_url = body.get("audio_url")
        meeting_title = body.get("meeting_title", "")
        language = body.get("language", "en")
        use_openai = body.get("use_openai", True)
        if not audio_url:
            raise HTTPException(status_code=400, detail="'audio_url' is required")
        with tempfile.NamedTemporaryFile(delete=False, suffix=".audio") as temp_file:
            r = requests.get(audio_url, stream=True, timeout=60)
            r.raise_for_status()
            for chunk in r.iter_content(chunk_size=8192):
                if chunk:
                    temp_file.write(chunk)
            temp_file_path = temp_file.name
        try:
            if use_openai:
                transcription_result = await transcription_service.transcribe_with_openai(temp_file_path, language)
            else:
                transcription_result = await transcription_service.transcribe_audio(temp_file_path, language)
            if not transcription_result["success"]:
                raise HTTPException(status_code=500, detail=transcription_result["error"])
            summary_result = await summarization_service.generate_summary(
                transcription_result["transcript"], meeting_title
            )
            if not summary_result["success"]:
                raise HTTPException(status_code=500, detail=summary_result["error"])
            return JSONResponse(content={
                "success": True,
                "transcription": transcription_result,
                "summary": summary_result["summary"],
                "meeting_title": meeting_title
            })
        finally:
            if os.path.exists(temp_file_path):
                os.unlink(temp_file_path)
    except Exception as e:
        logger.error(f"Transcribe-and-summarize URL endpoint error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/transcribe-and-summarize")
async def transcribe_and_summarize(
    file: UploadFile = File(...),
    meeting_title: str = "",
    language: str = "en",
    use_openai: bool = False
) -> Dict[str, Any]:
    """
    Transcribe audio and generate a comprehensive summary
    """
    try:
        # Validate file type (allow audio and video)
        if not (file.content_type.startswith("audio/") or file.content_type.startswith("video/")):
            raise HTTPException(status_code=400, detail="File must be an audio or video file")
        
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
            
            # Speaker diarization and alignment
            try:
                diarization = await transcription_service.get_speaker_diarization(temp_file_path)
                speaker_timeline = diarization.get("speakers", []) if diarization.get("success", True) else []
            except Exception:
                speaker_timeline = []
            # Build a simple speaker map (Speaker 1, Speaker 2, ...)
            speaker_ids = []
            for i, sp in enumerate(speaker_timeline):
                spk_id = sp.get("speaker_id") or f"speaker_{i+1}"
                speaker_ids.append(spk_id)
                sp["speaker_id"] = spk_id
            unique_ids = list(dict.fromkeys(speaker_ids))
            # Normalize pyannote labels like SPEAKER_00 to Speaker 1, etc.
            def pretty_label(idx: int, raw: str) -> str:
                return f"Speaker {idx+1}"
            speaker_map = {sid: pretty_label(i, sid) for i, sid in enumerate(unique_ids)}

            # Assign speaker to each transcript segment by maximum time overlap with diarization turns
            def overlap(a_start: float, a_end: float, b_start: float, b_end: float) -> float:
                left = max(a_start, b_start)
                right = min(a_end, b_end)
                return max(0.0, right - left)

            segments = transcription_result.get("segments", [])
            for seg in segments:
                seg_start = float(seg.get("start", 0))
                seg_end = float(seg.get("end", seg_start))
                best_sid = None
                best_ov = 0.0
                for sp in speaker_timeline:
                    st = float(sp.get("start_time", 0))
                    et = float(sp.get("end_time", st))
                    ov = overlap(seg_start, seg_end, st, et)
                    if ov > best_ov:
                        best_ov = ov
                        best_sid = sp.get("speaker_id")
                # If no overlap, pick the closest turn by start time
                if best_sid is None and speaker_timeline:
                    closest = min(speaker_timeline, key=lambda sp: abs(float(sp.get("start_time", 0)) - seg_start))
                    best_sid = closest.get("speaker_id")
                if best_sid:
                    seg["speaker"] = best_sid
            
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
                "speakers": speaker_map,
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
        # Validate file type (allow audio and video)
        if not (file.content_type.startswith("audio/") or file.content_type.startswith("video/")):
            raise HTTPException(status_code=400, detail="File must be an audio or video file")
        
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
