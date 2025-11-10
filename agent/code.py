import os
from langchain.chat_models import init_chat_model
from artifact.state import State
from model.model import get_llm
from prompt.make_code import CODING

llm = get_llm()

def chatbot(state: State):
    return {"messages": [llm.invoke(state["messages"])]}

def make_code(state: State):
    prompt = CODING.format(plan=state["plan"])
    response = llm.invoke(prompt)

    txt = response.content
    return {"code": txt}