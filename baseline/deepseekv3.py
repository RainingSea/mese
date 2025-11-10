from langchain.agents import create_agent
from langchain_deepseek import ChatDeepSeek
from prompt_for_baseline import RULES
import os
from openai import OpenAI

os.environ["OPENAI_API_KEY"] = "sk-d2kqS2XA5BpTCyKTn9m05MNUbe6awegwK2xkQrMdH9JJFVoA"
os.environ["OPENAI_BASE_URL"] = "https://api.chatanywhere.tech"

task = """## Objective

Design a simple 2048 game.

## Core Features

The game board should be divided into a 4x4 grid.
Players can control the game using the arrow keys on the keyboard.
Automatically generate two random tiles ("2" or "4") on the board at the start of the game.
Tiles move in the direction pressed (up, down, left, or right) and combine according to the game rules.
A new tile ("2" or "4") is generated in an empty cell after each valid move.
Detect and display a "Game Over" message when no more moves are possible.
Save the current game state (board layout and score) to a local text file.
Load a saved game state from a local text file to continue gameplay.
Keep track of the player's score during the game.
"""

# # 初始化 OpenAI 客户端
client = OpenAI()  # 替换成你的 API key

def get_completion(prompt):
    try:
        # 创建聊天完成请求
        response = client.chat.completions.create(
            model="deepseek-v3",  # 使用的模型
            messages=[
                {"role": "user", "content": f"""Given a software description: {task}. Generate a software project code, only output code. Your output must following file format, first include the file name with file extention with *** plus a space, then use 3 backticks and the code language type, then the real code, for example:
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
"""}
            ],
            temperature=0.7
        )
        
        # 返回生成的回复
        return response.choices[0].message.content
    except Exception as e:
        return f"Error: {str(e)}"

# 测试代码
if __name__ == "__main__":
    prompt = "Hello, what is Python?"
    response = get_completion(prompt)
    print(response)

