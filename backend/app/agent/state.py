from typing import TypedDict, List, Dict, Any, Optional

class ComplaintState(TypedDict):
    complaint_id: int
    complaint_number: str
    title: str
    product_name: str
    product_type: str
    batch_number: Optional[str]
    manufacturing_site: Optional[str]
    manufacturing_date: Optional[str]
    expiry_date: Optional[str]
    customer_name: Optional[str]
    customer_type: Optional[str]
    received_date: Optional[str]
    incident_date: Optional[str]
    severity: str
    sample_received: bool
    complaint_text: str
    
    # Existing DB Complaints for duplicate search
    existing_complaints: List[Dict[str, Any]]
    
    # State tracking & outputs
    current_step: str
    completeness_score: float
    missing_fields: List[str]
    extracted_fields: Dict[str, Any]
    
    risk_classification: str
    risk_reasoning: str
    
    is_duplicate: bool
    duplicate_match_number: Optional[str]
    duplicate_similarity_score: float
    duplicate_reasoning: str
    
    five_whys: List[Dict[str, Any]]
    fishbone: Dict[str, Any]
    capa_actions: List[Dict[str, Any]]
    investigation_summary: str
    
    execution_logs: List[Dict[str, Any]]
