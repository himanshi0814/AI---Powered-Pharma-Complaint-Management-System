from langgraph.graph import StateGraph, END
from .state import ComplaintState
from .nodes import (
    completeness_checker_node,
    risk_classifier_node,
    duplicate_detector_node,
    root_cause_analysis_node,
    capa_recommender_node,
    summary_generator_node
)

def build_complaint_graph():
    """Builds and compiles the LangGraph state graph for Pharma QMS Complaint processing."""
    builder = StateGraph(ComplaintState)
    
    # Add Nodes
    builder.add_node("completeness_checker", completeness_checker_node)
    builder.add_node("risk_classifier", risk_classifier_node)
    builder.add_node("duplicate_detector", duplicate_detector_node)
    builder.add_node("root_cause_analysis", root_cause_analysis_node)
    builder.add_node("capa_recommender", capa_recommender_node)
    builder.add_node("summary_generator", summary_generator_node)
    
    # Add Sequential Edges
    builder.set_entry_point("completeness_checker")
    builder.add_edge("completeness_checker", "risk_classifier")
    builder.add_edge("risk_classifier", "duplicate_detector")
    builder.add_edge("duplicate_detector", "root_cause_analysis")
    builder.add_edge("root_cause_analysis", "capa_recommender")
    builder.add_edge("capa_recommender", "summary_generator")
    builder.add_edge("summary_generator", END)
    
    return builder.compile()

# Global compiled graph instance
complaint_agent_graph = build_complaint_graph()

def run_complaint_pipeline(initial_state: ComplaintState) -> ComplaintState:
    """Executes the compiled LangGraph workflow step by step."""
    final_state = complaint_agent_graph.invoke(initial_state)
    return final_state
