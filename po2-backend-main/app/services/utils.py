import json
import logging
import re

logger = logging.getLogger(__name__)

def parse_response_to_json(response_text: str, source_label="LLM Response") -> dict:
    """
    Attempts to parse an LLM response into a JSON object, cleaning and validating.
    """
    if not response_text:
        return {"error": f"{source_label} returned empty response"}

    try:
        # Extract JSON block if formatted with ```json ... ```
        match = re.search(r"```json\s*(.*?)\s*```", response_text, re.DOTALL)
        json_str = match.group(1).strip() if match else response_text.strip()

        # Minor cleaning: remove trailing commas
        json_str = re.sub(r',\s*([\]}])', r'\1', json_str)

        parsed = json.loads(json_str)
        return parsed
    except json.JSONDecodeError as e:
        logging.error(f"JSON parsing failed from {source_label}: {e}")
        return {
            "error": f"Failed to parse JSON from {source_label}",
            "raw_text_start": response_text[:300] + "..." if len(response_text) > 300 else response_text
        }

def run_ai_analysis(model_obj, prompt_parts: list, source_label: str) -> str:
    try:
        response = model_obj.generate_content(prompt_parts)
        parts = response.candidates[0].content.parts
        response_text = "".join(p.text for p in parts).strip()
        logger.info(f"[{source_label}] Model raw response: {response_text[:300]}...")
        return response_text
    except Exception as e:
        logger.exception(f"[{source_label}] AI model invocation failed: {str(e)}")
        return f"API_ERROR: {str(e)}"
