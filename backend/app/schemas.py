from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from datetime import datetime

class ComplaintBase(BaseModel):
    title: str
    product_name: str
    product_type: Optional[str] = "FDF"
    batch_number: Optional[str] = None
    manufacturing_site: Optional[str] = None
    manufacturing_date: Optional[str] = None
    expiry_date: Optional[str] = None
    customer_name: Optional[str] = None
    customer_type: Optional[str] = None
    received_date: Optional[str] = None
    incident_date: Optional[str] = None
    severity: Optional[str] = "Unclassified"
    sample_received: Optional[bool] = False
    complaint_text: str
    source_document_name: Optional[str] = None

class ComplaintCreate(ComplaintBase):
    pass

class ComplaintUpdate(BaseModel):
    title: Optional[str] = None
    product_name: Optional[str] = None
    product_type: Optional[str] = None
    batch_number: Optional[str] = None
    manufacturing_site: Optional[str] = None
    severity: Optional[str] = None
    status: Optional[str] = None
    sample_received: Optional[bool] = None
    complaint_text: Optional[str] = None
    five_whys: Optional[List[Dict[str, Any]]] = None
    fishbone: Optional[Dict[str, Any]] = None
    capa_actions: Optional[List[Dict[str, Any]]] = None
    investigation_summary: Optional[str] = None

class AuditLogSchema(BaseModel):
    id: int
    action: str
    performed_by: str
    details: Optional[str] = None
    timestamp: datetime

    class Config:
        from_attributes = True

class ComplaintResponse(ComplaintBase):
    id: int
    complaint_number: str
    status: str
    completeness_score: float
    missing_fields: List[str]
    risk_classification: str
    risk_reasoning: Optional[str] = None
    is_duplicate: bool
    duplicate_match_number: Optional[str] = None
    duplicate_similarity_score: float
    duplicate_reasoning: Optional[str] = None
    five_whys: List[Dict[str, Any]]
    fishbone: Dict[str, Any]
    capa_actions: List[Dict[str, Any]]
    investigation_summary: Optional[str] = None
    agent_logs: List[Dict[str, Any]]
    created_at: datetime
    updated_at: datetime
    audit_logs: List[AuditLogSchema] = []

    class Config:
        from_attributes = True

class AgentRunRequest(BaseModel):
    complaint_id: int
    force_reanalysis: Optional[bool] = False

class AgentStepLog(BaseModel):
    step_name: str
    status: str
    timestamp: str
    details: Dict[str, Any]
