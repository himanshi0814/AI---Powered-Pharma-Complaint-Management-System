from sqlalchemy import Column, Integer, String, Text, Float, Boolean, DateTime, ForeignKey, JSON
from sqlalchemy.orm import relationship
import datetime
from .database import Base

class Complaint(Base):
    __tablename__ = "complaints"

    id = Column(Integer, primary_key=True, index=True)
    complaint_number = Column(String(50), unique=True, index=True)
    title = Column(String(255), nullable=False)
    product_name = Column(String(255), nullable=False)
    product_type = Column(String(50), default="FDF") # API or FDF
    batch_number = Column(String(100), nullable=True)
    manufacturing_site = Column(String(100), nullable=True)
    manufacturing_date = Column(String(50), nullable=True)
    expiry_date = Column(String(50), nullable=True)
    customer_name = Column(String(255), nullable=True)
    customer_type = Column(String(100), nullable=True) # Hospital, Pharmacy, Distributor, Regulatory
    received_date = Column(String(50), nullable=True)
    incident_date = Column(String(50), nullable=True)
    
    severity = Column(String(50), default="Unclassified") # Critical, Major, Minor, Unclassified
    status = Column(String(50), default="Logged") # Logged, Analyzing, In Investigation, RCA Completed, CAPA Approved, Closed
    sample_received = Column(Boolean, default=False)
    
    complaint_text = Column(Text, nullable=False)
    source_document_name = Column(String(255), nullable=True)
    
    # AI Processing Results
    completeness_score = Column(Float, default=0.0)
    missing_fields = Column(JSON, default=list)
    risk_classification = Column(String(50), default="Unassigned")
    risk_reasoning = Column(Text, nullable=True)
    
    is_duplicate = Column(Boolean, default=False)
    duplicate_match_number = Column(String(50), nullable=True)
    duplicate_similarity_score = Column(Float, default=0.0)
    duplicate_reasoning = Column(Text, nullable=True)
    
    five_whys = Column(JSON, default=list) # List of strings/dicts
    fishbone = Column(JSON, default=dict) # Categories: Man, Machine, Material, Method, Measurement, Environment
    capa_actions = Column(JSON, default=list) # List of dicts {type, action, owner, target_days}
    investigation_summary = Column(Text, nullable=True)
    
    agent_logs = Column(JSON, default=list) # Step by step execution logs from LangGraph
    
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)

    audit_logs = relationship("AuditLog", back_populates="complaint", cascade="all, delete-orphan")

class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, index=True)
    complaint_id = Column(Integer, ForeignKey("complaints.id"))
    action = Column(String(255), nullable=False)
    performed_by = Column(String(100), default="AI Agent")
    details = Column(Text, nullable=True)
    timestamp = Column(DateTime, default=datetime.datetime.utcnow)

    complaint = relationship("Complaint", back_populates="audit_logs")
