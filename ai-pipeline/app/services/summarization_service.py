import os
import logging
from typing import Dict, Any, List
import openai
from openai import OpenAI
import json
import re
from datetime import datetime
import asyncio
import anthropic

logger = logging.getLogger(__name__)

class SummarizationService:
    def __init__(self):
        self.openai_client = OpenAI(api_key=os.getenv("OPENAI_API_KEY")) if os.getenv("OPENAI_API_KEY") else None
        # Initialize Anthropic client for Claude
        self.anthropic_client = anthropic.Anthropic(api_key=os.getenv("ANTHROPIC_API_KEY")) if os.getenv("ANTHROPIC_API_KEY") and os.getenv("ANTHROPIC_API_KEY") != "your-anthropic-key" else None
        
    async def generate_summary(self, transcript: str, meeting_title: str = "", use_claude: bool = False) -> Dict[str, Any]:
        """
        Generate a comprehensive meeting summary using GPT-4 or Claude-3
        """
        try:
            if use_claude and self.anthropic_client:
                return await self._generate_summary_claude(transcript, meeting_title)
            if self.openai_client:
                return await self._generate_summary_openai(transcript, meeting_title)
            # Fallback when no external provider available
            return self._generate_summary_local(transcript, meeting_title)
            
        except Exception as e:
            logger.error(f"Summarization failed: {str(e)}")
            # Fallback to local summarization on error
            return self._generate_summary_local(transcript, meeting_title)

    def _generate_summary_local(self, transcript: str, meeting_title: str) -> Dict[str, Any]:
        # Minimal heuristic summary without external APIs
        try:
            # Take first 2 sentences as executive summary
            sentences = re.split(r'(?<=[.!?])\s+', transcript.strip()) if transcript else []
            executive = " ".join(sentences[:2]) if sentences else "No transcript content provided."
            # Key points: next up to 6 sentences as bullets
            key_points = [s.strip() for s in sentences[2:8] if s.strip()]
            # Very naive action item extraction: lines with keywords
            keywords = ["action", "todo", "follow up", "follow-up", "assign", "due", "deadline"]
            action_items = []
            for s in sentences:
                ls = s.lower()
                if any(k in ls for k in keywords):
                    action_items.append({
                        "description": s.strip(),
                        "assignee": "",
                        "due_date": None,
                        "priority": "medium"
                    })
                if len(action_items) >= 5:
                    break
            result = {
                "executive_summary": executive,
                "key_points": key_points or (sentences[:5] if sentences else []),
                "action_items": action_items,
                "decisions": [],
                "questions_and_answers": [],
                "next_steps": [],
                "sentiment": "neutral",
                "effectiveness_score": 6,
                "key_topics": [],
                "speaking_distribution": []
            }
            return {"success": True, "summary": result, "model_used": "local-fallback"}
        except Exception as e:
            logger.error(f"Local summarization failed: {str(e)}")
            return {"success": False, "error": str(e)}

    async def _generate_summary_openai(self, transcript: str, meeting_title: str) -> Dict[str, Any]:
        """Generate summary using OpenAI GPT-4"""
        prompt = f"""
        Please analyze the following meeting transcript and provide a comprehensive summary.
        
        Meeting Title: {meeting_title}
        
        Transcript:
        {transcript}
        
        Please provide:
        1. A concise executive summary (2-3 sentences)
        2. Key discussion points (5-8 bullet points)
        3. Action items with assignees and due dates (if mentioned)
        4. Decisions made during the meeting
        5. Questions raised and their answers
        6. Next steps or follow-up items
        7. Overall sentiment of the meeting (positive, neutral, negative)
        8. Meeting effectiveness score (1-10)
        9. Key topics discussed
        10. Speaking time distribution (if multiple speakers)
        
        Format the response as JSON with the following structure:
        {{
            "executive_summary": "string",
            "key_points": ["list of strings"],
            "action_items": [
                {{
                    "description": "string",
                    "assignee": "string",
                    "due_date": "string or null",
                    "priority": "high|medium|low"
                }}
            ],
            "decisions": ["list of strings"],
            "questions_and_answers": [
                {{
                    "question": "string",
                    "answer": "string"
                }}
            ],
            "next_steps": ["list of strings"],
            "sentiment": "positive|neutral|negative",
            "effectiveness_score": 1-10,
            "key_topics": ["list of topics"],
            "speaking_distribution": [
                {{
                    "speaker": "string",
                    "percentage": number
                }}
            ]
        }}
        """
        
        try:
            response = self.openai_client.chat.completions.create(
                model="gpt-4",
                messages=[
                    {"role": "system", "content": "You are an expert meeting analyst. Provide clear, actionable summaries with quantitative insights."},
                    {"role": "user", "content": prompt}
                ],
                temperature=0.3,
                max_tokens=3000
            )
        except Exception as e:
            logger.error(f"OpenAI API call failed: {str(e)}")
            # Fallback to local summarization on API error
            return self._generate_summary_local(transcript, meeting_title)
        
        summary_data = json.loads(response.choices[0].message.content)
        
        return {
            "success": True,
            "summary": summary_data,
            "model_used": "gpt-4"
        }

    async def _generate_summary_claude(self, transcript: str, meeting_title: str) -> Dict[str, Any]:
        """Generate summary using Anthropic Claude-3"""
        prompt = f"""
        Human: Please analyze this meeting transcript and provide a comprehensive summary.

        Meeting: {meeting_title}
        Transcript: {transcript}

        Provide a JSON response with:
        - executive_summary
        - key_points
        - action_items (with assignee, due_date, priority)
        - decisions
        - questions_and_answers
        - next_steps
        - sentiment analysis
        - effectiveness_score (1-10)
        - key_topics
        - speaking_distribution

        Assistant: I'll analyze the meeting transcript and provide a comprehensive summary.
        """
        
        try:
            response = self.anthropic_client.messages.create(
                model="claude-3-opus-20240229",
                max_tokens=3000,
                temperature=0.3,
                messages=[{"role": "user", "content": prompt}]
            )
        except Exception as e:
            logger.error(f"Anthropic API call failed: {str(e)}")
            # Fallback to OpenAI or local summarization
            if self.openai_client:
                return await self._generate_summary_openai(transcript, meeting_title)
            else:
                return self._generate_summary_local(transcript, meeting_title)
        
        # Parse Claude's response
        content = response.content[0].text
        # Extract JSON from Claude's response
        json_match = re.search(r'\{.*\}', content, re.DOTALL)
        if json_match:
            summary_data = json.loads(json_match.group())
        else:
            raise ValueError("Could not parse JSON from Claude response")
        
        return {
            "success": True,
            "summary": summary_data,
            "model_used": "claude-3-opus"
        }
    
    async def extract_action_items(self, transcript: str, use_claude: bool = False) -> Dict[str, Any]:
        """
        Extract action items from meeting transcript with enhanced context
        """
        try:
            prompt = f"""
            Extract action items from the following meeting transcript with detailed context.
            
            Transcript:
            {transcript}
            
            For each action item, identify:
            - The task description (be specific and actionable)
            - Who is responsible (assignee)
            - When it's due (if mentioned or inferred)
            - Priority level (high, medium, low)
            - Context or rationale for the action
            - Dependencies on other tasks
            - Success criteria or deliverables
            
            Format as JSON:
            {{
                "action_items": [
                    {{
                        "description": "string",
                        "assignee": "string",
                        "due_date": "string or null",
                        "priority": "high|medium|low",
                        "context": "string",
                        "dependencies": ["list of dependencies"],
                        "success_criteria": "string"
                    }}
                ]
            }}
            """
            
            if use_claude and self.anthropic_client:
                try:
                    response = self.anthropic_client.messages.create(
                        model="claude-3-opus-20240229",
                        max_tokens=2000,
                        temperature=0.2,
                        messages=[{"role": "user", "content": prompt}]
                    )
                except Exception as e:
                    logger.error(f"Anthropic API call failed: {str(e)}")
                    # Fallback to OpenAI or local extraction
                    if self.openai_client:
                        response = self.openai_client.chat.completions.create(
                            model="gpt-4",
                            messages=[
                                {"role": "system", "content": "Extract specific, actionable items from meeting transcripts with full context."},
                                {"role": "user", "content": prompt}
                            ],
                            temperature=0.2,
                            max_tokens=2000
                        )
                    else:
                        raise e
                content = response.content[0].text
                json_match = re.search(r'\{.*\}', content, re.DOTALL)
                action_items = json.loads(json_match.group())
            elif self.openai_client:
                response = self.openai_client.chat.completions.create(
                    model="gpt-4",
                    messages=[
                        {"role": "system", "content": "Extract specific, actionable items from meeting transcripts with full context."},
                        {"role": "user", "content": prompt}
                    ],
                    temperature=0.2,
                    max_tokens=2000
                )
                action_items = json.loads(response.choices[0].message.content)
            else:
                # Local fallback: extract lines with naive keyword search
                sentences = re.split(r'(?<=[.!?])\s+', transcript.strip()) if transcript else []
                keywords = ["action", "todo", "follow up", "follow-up", "assign", "due", "deadline"]
                items = []
                for s in sentences:
                    ls = s.lower()
                    if any(k in ls for k in keywords):
                        items.append({
                            "description": s.strip(),
                            "assignee": "",
                            "due_date": None,
                            "priority": "medium",
                            "context": "",
                            "dependencies": [],
                            "success_criteria": ""
                        })
                    if len(items) >= 10:
                        break
                return {
                    "success": True,
                    "action_items": items,
                    "model_used": "local-fallback"
                }
            
        except Exception as e:
            logger.error(f"Action item extraction failed: {str(e)}")
            # Local fallback on error
            sentences = re.split(r'(?<=[.!?])\s+', transcript.strip()) if transcript else []
            items = [{"description": s.strip(), "assignee": "", "due_date": None, "priority": "medium", "context": "", "dependencies": [], "success_criteria": ""} for s in sentences[:5]]
            return {"success": True, "action_items": items, "model_used": "local-fallback"}
    
    async def analyze_sentiment(self, transcript: str, include_emotions: bool = True) -> Dict[str, Any]:
        """
        Analyze the sentiment, tone, and emotional dynamics of the meeting
        """
        try:
            prompt = f"""
            Analyze the sentiment and emotional dynamics of this meeting transcript.
            
            Transcript:
            {transcript}
            
            Provide detailed analysis in JSON format:
            {{
                "overall_sentiment": "positive|neutral|negative",
                "sentiment_score": 0.0-1.0,
                "confidence": 0.0-1.0,
                "tone_analysis": "string describing the tone",
                "engagement_level": "high|medium|low",
                "energy_level": "high|medium|low",
                "collaboration_quality": "excellent|good|fair|poor",
                "conflict_indicators": ["list of any conflict signs"],
                "positive_indicators": ["list of positive engagement signs"],
                "speaker_sentiments": [
                    {{
                        "speaker": "string",
                        "sentiment": "positive|neutral|negative",
                        "engagement": "high|medium|low"
                    }}
                ],
                "key_emotions": ["list of emotions detected"],
                "meeting_phases": [
                    {{
                        "phase": "opening|discussion|decision|closing",
                        "sentiment": "positive|neutral|negative",
                        "energy": "high|medium|low"
                    }}
                ]
            }}
            """
            
            try:
                response = self.openai_client.chat.completions.create(
                    model="gpt-4",
                    messages=[
                        {"role": "system", "content": "Analyze meeting sentiment and emotional dynamics with detailed insights."},
                        {"role": "user", "content": prompt}
                    ],
                    temperature=0.3,
                    max_tokens=1500
                )
            except Exception as e:
                logger.error(f"OpenAI API call failed: {str(e)}")
                # Fallback to local sentiment analysis
                return {
                    "success": True,
                    "sentiment": {
                        "overall_sentiment": "neutral",
                        "sentiment_score": 0.5,
                        "confidence": 0.5,
                        "tone_analysis": "",
                        "engagement_level": "medium",
                        "energy_level": "medium",
                        "collaboration_quality": "fair",
                        "positive_indicators": [],
                        "speaker_sentiments": [],
                        "meeting_phases": []
                    }
                }
            
            sentiment_data = json.loads(response.choices[0].message.content)
            
            return {"success": True, "sentiment": sentiment_data}
            
        except Exception as e:
            logger.error(f"Sentiment analysis failed: {str(e)}")
            # Local fallback: naive neutral sentiment
            return {
                "success": True,
                "sentiment": {
                    "overall_sentiment": "neutral",
                    "sentiment_score": 0.5,
                    "confidence": 0.5,
                    "tone_analysis": "",
                    "engagement_level": "medium",
                    "energy_level": "medium",
                    "collaboration_quality": "fair",
                    "positive_indicators": [],
                    "speaker_sentiments": [],
                    "meeting_phases": []
                }
            }

    async def analyze_meeting_effectiveness(self, transcript: str, meeting_duration: int = None) -> Dict[str, Any]:
        """
        Analyze meeting effectiveness and provide improvement recommendations
        """
        try:
            prompt = f"""
            Analyze the effectiveness of this meeting and provide improvement recommendations.
            
            Meeting Duration: {meeting_duration} minutes (if provided)
            Transcript:
            {transcript}
            
            Evaluate the meeting on these dimensions and provide a JSON response:
            {{
                "effectiveness_score": 1-10,
                "participation_quality": {{
                    "score": 1-10,
                    "balanced_participation": true/false,
                    "dominant_speakers": ["list"],
                    "quiet_participants": ["list"]
                }},
                "agenda_adherence": {{
                    "score": 1-10,
                    "stayed_on_topic": true/false,
                    "tangents": ["list of off-topic discussions"]
                }},
                "decision_making": {{
                    "score": 1-10,
                    "decisions_made": number,
                    "clear_outcomes": true/false
                }},
                "time_management": {{
                    "score": 1-10,
                    "appropriate_length": true/false,
                    "pacing": "too_fast|appropriate|too_slow"
                }},
                "action_orientation": {{
                    "score": 1-10,
                    "actionable_outcomes": number,
                    "clear_ownership": true/false
                }},
                "recommendations": [
                    {{
                        "category": "participation|agenda|decisions|time|actions",
                        "suggestion": "string",
                        "priority": "high|medium|low"
                    }}
                ],
                "strengths": ["list of meeting strengths"],
                "areas_for_improvement": ["list of improvement areas"]
            }}
            """
            
            try:
                response = self.openai_client.chat.completions.create(
                    model="gpt-4",
                    messages=[
                        {"role": "system", "content": "You are a meeting effectiveness expert. Provide actionable insights for improvement."},
                        {"role": "user", "content": prompt}
                    ],
                    temperature=0.3,
                    max_tokens=2000
                )
            except Exception as e:
                logger.error(f"OpenAI API call failed: {str(e)}")
                # Fallback to local effectiveness analysis
                return {
                    "success": True,
                    "effectiveness": {
                        "effectiveness_score": 5,
                        "participation_quality": {
                            "score": 5,
                            "balanced_participation": False,
                            "dominant_speakers": [],
                            "quiet_participants": []
                        },
                        "agenda_adherence": {
                            "score": 5,
                            "stayed_on_topic": False,
                            "tangents": []
                        },
                        "decision_making": {
                            "score": 5,
                            "decisions_made": 0,
                            "clear_outcomes": False
                        },
                        "time_management": {
                            "score": 5,
                            "appropriate_length": False,
                            "pacing": "appropriate"
                        },
                        "action_orientation": {
                            "score": 5,
                            "actionable_outcomes": 0,
                            "clear_ownership": False
                        },
                        "recommendations": [],
                        "strengths": [],
                        "areas_for_improvement": []
                    }
                }
            
            effectiveness_data = json.loads(response.choices[0].message.content)
            
            return {
                "success": True,
                "effectiveness": effectiveness_data
            }
            
        except Exception as e:
            logger.error(f"Meeting effectiveness analysis failed: {str(e)}")
            return {
                "success": False,
                "error": str(e)
            }

    async def extract_key_topics(self, transcript: str) -> Dict[str, Any]:
        """
        Extract and categorize key topics discussed in the meeting
        """
        try:
            prompt = f"""
            Extract and categorize the key topics discussed in this meeting.
            
            Transcript:
            {transcript}
            
            Provide analysis in JSON format:
            {{
                "primary_topics": [
                    {{
                        "topic": "string",
                        "category": "strategic|operational|administrative|technical|other",
                        "time_spent": "high|medium|low",
                        "importance": "high|medium|low",
                        "outcome": "resolved|in_progress|tabled|needs_followup"
                    }}
                ],
                "topic_transitions": [
                    {{
                        "from_topic": "string",
                        "to_topic": "string",
                        "transition_quality": "smooth|abrupt|natural"
                    }}
                ],
                "topic_clusters": [
                    {{
                        "cluster_name": "string",
                        "related_topics": ["list"]
                    }}
                ]
            }}
            """
            
            try:
                response = self.openai_client.chat.completions.create(
                    model="gpt-4",
                    messages=[
                        {"role": "system", "content": "Extract and analyze discussion topics with detailed categorization."},
                        {"role": "user", "content": prompt}
                    ],
                    temperature=0.3,
                    max_tokens=1500
                )
            except Exception as e:
                logger.error(f"OpenAI API call failed: {str(e)}")
                # Fallback to local topic analysis
                return {
                    "success": True,
                    "topics": {
                        "primary_topics": [],
                        "topic_transitions": [],
                        "topic_clusters": []
                    }
                }
            
            topics_data = json.loads(response.choices[0].message.content)
            
            return {
                "success": True,
                "topics": topics_data
            }
            
        except Exception as e:
            logger.error(f"Topic extraction failed: {str(e)}")
            return {
                "success": False,
                "error": str(e)
            }

    async def generate_comprehensive_analysis(self, transcript: str, meeting_title: str = "", 
                                            meeting_duration: int = None, use_claude: bool = False) -> Dict[str, Any]:
        """
        Generate a comprehensive analysis combining all AI capabilities
        """
        try:
            # Run all analyses in parallel
            tasks = [
                self.generate_summary(transcript, meeting_title, use_claude),
                self.extract_action_items(transcript, use_claude),
                self.analyze_sentiment(transcript),
                self.analyze_meeting_effectiveness(transcript, meeting_duration),
                self.extract_key_topics(transcript)
            ]
            
            results = await asyncio.gather(*tasks, return_exceptions=True)
            
            # Combine all results
            comprehensive_analysis = {
                "success": True,
                "analysis_timestamp": datetime.now().isoformat(),
                "meeting_title": meeting_title,
                "meeting_duration": meeting_duration,
                "model_used": "claude-3" if use_claude else "gpt-4"
            }
            
            # Add each analysis result
            analysis_types = ["summary", "action_items", "sentiment", "effectiveness", "topics"]
            for i, result in enumerate(results):
                if isinstance(result, Exception):
                    comprehensive_analysis[f"{analysis_types[i]}_error"] = str(result)
                elif result.get("success"):
                    comprehensive_analysis[analysis_types[i]] = result
                else:
                    comprehensive_analysis[f"{analysis_types[i]}_error"] = result.get("error", "Unknown error")
            
            return comprehensive_analysis
            
        except Exception as e:
            logger.error(f"Comprehensive analysis failed: {str(e)}")
            return {
                "success": False,
                "error": str(e)
            }