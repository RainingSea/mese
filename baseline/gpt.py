from langchain.agents import create_agent
from prompt_for_baseline import RULES
from util.IO.code_save import message_to_file

import os
os.environ["OPENAI_API_KEY"] = "sk-d2kqS2XA5BpTCyKTn9m05MNUbe6awegwK2xkQrMdH9JJFVoA"
os.environ["OPENAI_BASE_URL"] = "https://api.chatanywhere.tech"

from pydantic import BaseModel

# model = "gpt-4o-mini"
model="gpt-5"

agent = create_agent(
    
    model=model
)

task = """## Objective

Develop a racing game.

## Core Features

The game interface features a three-lane route, with a few obstacles on each lane ,but not all three lanes will have obstacles simultaneously.
The three lanes at the starting point are free of obstacles.Display the vehicle's speed and the distance traveled in the top right corner of the interface.
Car should be controllable by the player using the arrow keys (up, down, left, right), to speed up, speed down and shifts to an adjacent lane.
In the game interface, the vehicle remains stationary while the obstacles move backward, simulating the vehicle's forward movement.
When the "s" is pressed the car should stop (set the speed to 0) .
There are two types of obstacles. One causes the vehicle to slow down upon contact, while the other immediately ends the game.
"""

response = agent.invoke(
    {"messages": [{"role": "user", "content": f"""Given a software description: {task}. Generate a software project code, only output code. Your output must following file format, first include the file name with file extention with *** plus a space, then use 3 backticks and the code language type, then the real code, for example:
*** main.py
```python
...
```

*** data.json
```json
...
```

*** a.txt
```txt
admin|admin123
user1|user123
```
{RULES}
"""}]}
)
print(response["messages"][1].content)
message_to_file(f"E:/Project/自用/test/mese/code/{model}/racing", response["messages"][1].content)