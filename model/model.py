import os
from typing import Optional
from langchain.chat_models import init_chat_model

os.environ["OPENAI_API_KEY"] = "sk-d2kqS2XA5BpTCyKTn9m05MNUbe6awegwK2xkQrMdH9JJFVoA"
os.environ["OPENAI_BASE_URL"] = "https://api.chatanywhere.tech"

_llm: Optional[object] = None

def get_llm():
    """返回已初始化的 llm（懒初始化）。"""
    global _llm
    if _llm is None:
        if "OPENAI_API_KEY" not in os.environ:
            raise RuntimeError("please set environment OPENAI_API_KEY")
        # 如果需要默认 BASE URL，可以在这里设置默认值：
        os.environ.setdefault("OPENAI_BASE_URL", "https://api.chatanywhere.tech")
        _llm = init_chat_model("openai:gpt-4o-mini")
    return _llm