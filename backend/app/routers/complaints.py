import datetime
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import List, Optional, Dict, Any

class CopilotParseRequest(BaseModel):
    user_message: str
    current_form: Optional[Dict[str, Any]] = {}

from ..database import get_db
from ..models import Complaint, AuditLog
from ..schemas import ComplaintResponse, ComplaintCreate, ComplaintUpdate, AgentRunRequest
from ..agent.graph import run_complaint_pipeline
from ..agent.nodes import copilot_parse_node
from ..agent.state import ComplaintState

router = APIRouter(prefix="/api/complaints", tags=["Complaints"])

@router.post("/copilot-parse")
def copilot_parse_endpoint(req: CopilotParseRequest):
    return copilot_parse_node(req.current_form or {}, req.user_message)


def generate_complaint_number(db: Session) -> str:
    year = datetime.datetime.now().year
    count = db.query(Complaint).count() + 1
    return f"CMP-{year}-{count:04d}"

def convert_db_to_state(complaint: Complaint, db: Session) -> ComplaintState:
    # Fetch historical complaints for duplicate comparison
    all_past = db.query(Complaint).filter(Complaint.id != complaint.id).all()
    past_list = [
        {
            "id": p.id,
            "complaint_number": p.complaint_number,
            "product_name": p.product_name,
            "batch_number": p.batch_number,
            "complaint_text": p.complaint_text
        }
        for p in all_past
    ]
    
    return {
        "complaint_id": complaint.id,
        "complaint_number": complaint.complaint_number,
        "title": complaint.title,
        "product_name": complaint.product_name,
        "product_type": complaint.product_type or "FDF",
        "batch_number": complaint.batch_number,
        "manufacturing_site": complaint.manufacturing_site,
        "manufacturing_date": complaint.manufacturing_date,
        "expiry_date": complaint.expiry_date,
        "customer_name": complaint.customer_name,
        "customer_type": complaint.customer_type,
        "received_date": complaint.received_date,
        "incident_date": complaint.incident_date,
        "severity": complaint.severity or "Unclassified",
        "sample_received": complaint.sample_received or False,
        "complaint_text": complaint.complaint_text,
        "existing_complaints": past_list,
        "current_step": "Initialized",
        "completeness_score": 0.0,
        "missing_fields": [],
        "extracted_fields": {},
        "risk_classification": "Unassigned",
        "risk_reasoning": "",
        "is_duplicate": False,
        "duplicate_match_number": None,
        "duplicate_similarity_score": 0.0,
        "duplicate_reasoning": "",
        "five_whys": [],
        "fishbone": {},
        "capa_actions": [],
        "investigation_summary": "",
        "execution_logs": []
    }

@router.get("", response_model=List[ComplaintResponse])
def get_complaints(
    status: Optional[str] = None,
    severity: Optional[str] = None,
    product_type: Optional[str] = None,
    search: Optional[str] = None,
    db: Session = Depends(get_db)
):
    query = db.query(Complaint)
    if status and status != "All":
        query = query.filter(Complaint.status == status)
    if severity and severity != "All":
        query = query.filter(Complaint.severity == severity)
    if product_type and product_type != "All":
        query = query.filter(Complaint.product_type == product_type)
    if search:
        s = f"%{search}%"
        query = query.filter(
            (Complaint.title.like(s)) |
            (Complaint.product_name.like(s)) |
            (Complaint.batch_number.like(s)) |
            (Complaint.complaint_number.like(s))
        )
    return query.order_by(Complaint.created_at.desc()).all()

@router.post("", response_model=ComplaintResponse)
def create_complaint(data: ComplaintCreate, db: Session = Depends(get_db)):
    comp_num = generate_complaint_number(db)
    
    new_comp = Complaint(
        complaint_number=comp_num,
        title=data.title,
        product_name=data.product_name,
        product_type=data.product_type or "FDF",
        batch_number=data.batch_number,
        manufacturing_site=data.manufacturing_site or "Site 1 - Hyderabad",
        manufacturing_date=data.manufacturing_date,
        expiry_date=data.expiry_date,
        customer_name=data.customer_name,
        customer_type=data.customer_type or "Hospital",
        received_date=data.received_date or datetime.date.today().isoformat(),
        incident_date=data.incident_date or datetime.date.today().isoformat(),
        severity=data.severity or "Unclassified",
        status="Analyzing",
        sample_received=data.sample_received or False,
        complaint_text=data.complaint_text,
        source_document_name=data.source_document_name or "Direct Manual Intake",
        five_whys=[],
        fishbone={},
        capa_actions=[],
        agent_logs=[]
    )
    
    db.add(new_comp)
    db.commit()
    db.refresh(new_comp)
    
    # Audit log entry
    audit = AuditLog(
        complaint_id=new_comp.id,
        action="Complaint Logged & Submitted",
        performed_by="QMS Intake User",
        details=f"Created complaint {comp_num} for product {data.product_name}."
    )
    db.add(audit)
    db.commit()
    
    # Run LangGraph AI Agent Workflow immediately!
    initial_state = convert_db_to_state(new_comp, db)
    final_state = run_complaint_pipeline(initial_state)
    
    # Update DB model with AI Agent results
    new_comp.completeness_score = final_state.get("completeness_score", 85.0)
    new_comp.missing_fields = final_state.get("missing_fields", [])
    new_comp.severity = final_state.get("severity", "MAJOR")
    new_comp.risk_classification = final_state.get("risk_classification", "MAJOR")
    new_comp.risk_reasoning = final_state.get("risk_reasoning", "")
    new_comp.is_duplicate = final_state.get("is_duplicate", False)
    new_comp.duplicate_match_number = final_state.get("duplicate_match_number")
    new_comp.duplicate_similarity_score = final_state.get("duplicate_similarity_score", 0.0)
    new_comp.duplicate_reasoning = final_state.get("duplicate_reasoning", "")
    new_comp.five_whys = final_state.get("five_whys", [])
    new_comp.fishbone = final_state.get("fishbone", {})
    new_comp.capa_actions = final_state.get("capa_actions", [])
    new_comp.investigation_summary = final_state.get("investigation_summary", "")
    new_comp.agent_logs = final_state.get("execution_logs", [])
    new_comp.status = "RCA Completed"
    
    audit_ai = AuditLog(
        complaint_id=new_comp.id,
        action="LangGraph AI Pipeline Completed",
        performed_by="Groq AI Agent",
        details="Executed 6-node LangGraph workflow: Completeness, Risk Tier, Duplicates, 5-Whys, CAPAs, Summary."
    )
    db.add(audit_ai)
    db.commit()
    db.refresh(new_comp)
    
    return new_comp

@router.get("/{complaint_id}", response_model=ComplaintResponse)
def get_complaint(complaint_id: int, db: Session = Depends(get_db)):
    comp = db.query(Complaint).filter(Complaint.id == complaint_id).first()
    if not comp:
        raise HTTPException(status_code=404, detail="Complaint not found")
    return comp

@router.put("/{complaint_id}", response_model=ComplaintResponse)
def update_complaint(complaint_id: int, data: ComplaintUpdate, db: Session = Depends(get_db)):
    comp = db.query(Complaint).filter(Complaint.id == complaint_id).first()
    if not comp:
        raise HTTPException(status_code=404, detail="Complaint not found")
        
    update_dict = data.dict(exclude_unset=True)
    for field, val in update_dict.items():
        if val is not None:
            setattr(comp, field, val)
            
    comp.updated_at = datetime.datetime.utcnow()
    
    audit = AuditLog(
        complaint_id=comp.id,
        action="Complaint Record Updated",
        performed_by="QMS Lead Auditor",
        details=f"Updated attributes: {', '.join(update_dict.keys())}"
    )
    db.add(audit)
    db.commit()
    db.refresh(comp)
    return comp

@router.post("/{complaint_id}/analyze", response_model=ComplaintResponse)
def trigger_agent_analysis(complaint_id: int, db: Session = Depends(get_db)):
    comp = db.query(Complaint).filter(Complaint.id == complaint_id).first()
    if not comp:
        raise HTTPException(status_code=404, detail="Complaint not found")
        
    comp.status = "Analyzing"
    db.commit()
    
    initial_state = convert_db_to_state(comp, db)
    final_state = run_complaint_pipeline(initial_state)
    
    comp.completeness_score = final_state.get("completeness_score", 85.0)
    comp.missing_fields = final_state.get("missing_fields", [])
    comp.severity = final_state.get("severity", "MAJOR")
    comp.risk_classification = final_state.get("risk_classification", "MAJOR")
    comp.risk_reasoning = final_state.get("risk_reasoning", "")
    comp.is_duplicate = final_state.get("is_duplicate", False)
    comp.duplicate_match_number = final_state.get("duplicate_match_number")
    comp.duplicate_similarity_score = final_state.get("duplicate_similarity_score", 0.0)
    comp.duplicate_reasoning = final_state.get("duplicate_reasoning", "")
    comp.five_whys = final_state.get("five_whys", [])
    comp.fishbone = final_state.get("fishbone", {})
    comp.capa_actions = final_state.get("capa_actions", [])
    comp.investigation_summary = final_state.get("investigation_summary", "")
    comp.agent_logs = final_state.get("execution_logs", [])
    comp.status = "RCA Completed"
    
    audit = AuditLog(
        complaint_id=comp.id,
        action="Re-triggered LangGraph AI Analysis",
        performed_by="QMS User",
        details="Re-evaluated complaint with updated context."
    )
    db.add(audit)
    db.commit()
    db.refresh(comp)
    return comp

@router.delete("/{complaint_id}")
def delete_complaint(complaint_id: int, db: Session = Depends(get_db)):
    comp = db.query(Complaint).filter(Complaint.id == complaint_id).first()
    if not comp:
        raise HTTPException(status_code=404, detail="Complaint not found")
    db.delete(comp)
    db.commit()
    return {"message": f"Complaint {complaint_id} deleted successfully"}
