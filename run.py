from langgraph.graph import StateGraph, START
from artifact.state import State
from agent.prd import chatbot,make_prd
from agent.arch import chatbot,make_arch
from agent.plan import chatbot,make_plan
from agent.code import chatbot,make_code

graph_builder = StateGraph(State)
graph_builder.add_node("chatbot1", make_prd)
graph_builder.add_node("chatbot2", make_arch)
graph_builder.add_node("chatbot3", make_plan)
graph_builder.add_node("chatbot4", make_code)

graph_builder.add_edge(START, "chatbot1")
graph_builder.add_edge("chatbot1", "chatbot2")
graph_builder.add_edge("chatbot2", "chatbot3")
graph_builder.add_edge("chatbot3", "chatbot4")

graph = graph_builder.compile()

resp = graph.invoke({"input_task": "how to make a personal blog."}) # type: ignore

print(resp)