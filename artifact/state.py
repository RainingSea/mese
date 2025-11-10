from typing import Annotated

from typing_extensions import TypedDict

from langgraph.graph import StateGraph, START
from langgraph.graph.message import add_messages


class State(TypedDict):
    messages: Annotated[list, add_messages]
    input_task:str
    prd:str
    arch:str
    plan:str
    code:Annotated[list, add_messages]

graph_builder = StateGraph(State)