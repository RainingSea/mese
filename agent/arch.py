import os
from langchain.chat_models import init_chat_model
from artifact.state import State
from model.model import get_llm
from prompt.make_arch import WRITE_ARCH

llm = get_llm()

def chatbot(state: State):
    return {"messages": [llm.invoke(state["messages"])]}

def make_arch(state: State):
    prompt = WRITE_ARCH.format(input_task=state["input_task"], prd=state["prd"])
    # raw llm output, type of AIMessage
    response = llm.invoke(prompt)

    # format transformation
    txt = response.content

    return {"arch": txt}