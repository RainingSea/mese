from langgraph.graph import StateGraph, START
from artifact.state import State
from agent.prd import chatbot,make_prd

graph_builder = StateGraph(State)
graph_builder.add_node("chatbot1", make_prd)
graph_builder.add_node("chatbot2", make_prd)

graph_builder.add_edge(START, "chatbot1")
# graph_builder.add_edge(START, "chatbot2")

graph = graph_builder.compile()

resp = graph.invoke({"input_task": "how to make a personal blog."}) # type: ignore
print(resp)