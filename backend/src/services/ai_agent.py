import json
import os
from openai import AsyncOpenAI
from typing import List, Dict, Any

client = AsyncOpenAI(api_key=os.getenv("OPENAI_API_KEY"))

async def extract_fields_from_chat(chat_history: List[Dict[str, Any]], fields_to_extract: List[Dict[str, str]]) -> Dict[str, str]:
    """
    Uses OpenAI to extract specified fields from the given chat history.
    
    fields_to_extract: [{"name": "budget", "description": "The budget of the customer"}]
    chat_history: [{"sender": "customer", "content": "hello"}]
    """
    
    # Format chat history for the prompt
    chat_text = ""
    for msg in chat_history:
        chat_text += f"{msg['sender'].capitalize()}: {msg['content']}\n"
        
    # Format schema for the prompt
    schema_desc = {}
    for field in fields_to_extract:
        schema_desc[field['name']] = field['description']
        
    system_prompt = f"""
You are an AI assistant that extracts specific data from a chat conversation between a business user and a customer.
You will be provided with a conversation transcript.
Extract the following fields based on their descriptions:
{json.dumps(schema_desc, indent=2)}

Return ONLY a valid JSON object where the keys are the field names and the values are the extracted string values.
If a field's value cannot be found in the conversation, set its value to null.
Do not include markdown blocks or any other text, just the raw JSON.
    """
    
    try:
        response = await client.chat.completions.create(
            model="gpt-4o", # Using a highly capable model for structured extraction
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": f"Conversation Transcript:\n{chat_text}"}
            ],
            response_format={"type": "json_object"},
            temperature=0.0
        )
        
        result_json = response.choices[0].message.content
        return json.loads(result_json)
        
    except Exception as e:
        print(f"Error during AI extraction: {e}")
        return {}
