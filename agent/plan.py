import os
from langchain.chat_models import init_chat_model
from artifact.state import State
from model.model import get_llm
from prompt.make_plan import WRITE_PLAN

llm = get_llm()

def chatbot(state: State):
    return {"messages": [llm.invoke(state["messages"])]}

def make_plan(state: State):
    prompt = WRITE_PLAN.format(prd=state["prd"], arch=state["arch"])
    response = llm.invoke(prompt)

    txt = response.content
    return {"plan": txt}