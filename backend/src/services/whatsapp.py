import random
from datetime import datetime, timedelta

def fetch_whatsapp_chat(customer_phone: str, limit: int = 50, since: datetime = None):
    """
    Mock function to simulate 'openwhatsapp' tool fetching chat history.
    In a real MVP, this would call the WhatsApp Cloud API or a third-party wrapper.
    """
    # Generating some dummy messages
    base_time = datetime.utcnow() - timedelta(days=1)
    
    dummy_chat = [
        {"sender": "customer", "content": "Hi, I'm looking for a new apartment.", "timestamp": base_time},
        {"sender": "user", "content": "Hello! I can help with that. What is your budget?", "timestamp": base_time + timedelta(minutes=5)},
        {"sender": "customer", "content": "My budget is around $1500/month.", "timestamp": base_time + timedelta(minutes=10)},
        {"sender": "user", "content": "Great, and what locations are you considering?", "timestamp": base_time + timedelta(minutes=15)},
        {"sender": "customer", "content": "Mostly downtown or the north side.", "timestamp": base_time + timedelta(minutes=20)},
        {"sender": "user", "content": "Got it. Any specific amenities like a gym or pool?", "timestamp": base_time + timedelta(minutes=25)},
        {"sender": "customer", "content": "A gym would be nice, but not a dealbreaker.", "timestamp": base_time + timedelta(minutes=30)},
        {"sender": "user", "content": "Can I have your email address to send you some listings?", "timestamp": base_time + timedelta(minutes=35)},
        {"sender": "customer", "content": "Sure, it's john.doe@example.com", "timestamp": base_time + timedelta(minutes=40)},
    ]

    if since:
        # Filter messages newer than `since`
        dummy_chat = [msg for msg in dummy_chat if msg["timestamp"] > since]

    return dummy_chat[-limit:]
