from langchain.agents import create_agent

import os
os.environ["OPENAI_API_KEY"] = "sk-d2kqS2XA5BpTCyKTn9m05MNUbe6awegwK2xkQrMdH9JJFVoA"
os.environ["OPENAI_BASE_URL"] = "https://api.chatanywhere.tech"

def get_weather(city: str) -> str:  
    """Get weather for a given city."""
    return f"It's always sunny in {city}!"

from pydantic import BaseModel

class WeatherResponse(BaseModel):
    conditions: str

agent = create_agent(
    model="gpt-4o-mini",
    tools=[get_weather],
    response_format=WeatherResponse  
)

response = agent.invoke(
    {"messages": [{"role": "user", "content": "what is the weather in sf"}]}
)