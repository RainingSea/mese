import os
from langchain.chat_models import init_chat_model
from artifact.state import State
from model.model import get_llm
from prompt.make_prd import WRITE_PRD

llm = get_llm()

def chatbot(state: State):
    return {"messages": [llm.invoke(state["messages"])]}

def make_prd(state: State):
    prompt = WRITE_PRD.format(input_task=state["input_task"])
    response = llm.invoke(prompt)

    txt = response.content
    return {"prd": txt}

