from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from ..database import get_db
from ..models import Complaint

router = APIRouter(prefix="/api/analytics", tags=["Analytics"])

@router.get("/dashboard")
def get_dashboard_analytics(db: Session = Depends(get_db)):
    total = db.query(Complaint).count()
    
    # Severity breakdown
    critical = db.query(Complaint).filter(Complaint.severity == "CRITICAL").count()
    major = db.query(Complaint).filter(Complaint.severity == "MAJOR").count()
    minor = db.query(Complaint).filter(Complaint.severity == "MINOR").count()
    unclassified = db.query(Complaint).filter((Complaint.severity == "Unclassified") | (Complaint.severity == None)).count()
    
    # Status breakdown
    logged = db.query(Complaint).filter(Complaint.status == "Logged").count()
    analyzing = db.query(Complaint).filter(Complaint.status == "Analyzing").count()
    rca_completed = db.query(Complaint).filter(Complaint.status == "RCA Completed").count()
    capa_approved = db.query(Complaint).filter(Complaint.status == "CAPA Approved").count()
    closed = db.query(Complaint).filter(Complaint.status == "Closed").count()
    
    # Product Type
    fdf_count = db.query(Complaint).filter(Complaint.product_type == "FDF").count()
    api_count = db.query(Complaint).filter(Complaint.product_type == "API").count()
    
    # Completeness avg
    avg_score_res = db.query(func.avg(Complaint.completeness_score)).scalar()
    avg_score = round(avg_score_res, 1) if avg_score_res else 0.0
    
    # Duplicate stats
    duplicates = db.query(Complaint).filter(Complaint.is_duplicate == True).count()
    dup_rate = round((duplicates / total * 100), 1) if total > 0 else 0.0
    
    return {
        "metrics": {
            "total_complaints": total,
            "critical_count": critical,
            "major_count": major,
            "minor_count": minor,
            "unclassified_count": unclassified,
            "avg_completeness_score": avg_score,
            "duplicate_rate_percent": dup_rate,
            "open_investigations": total - closed,
            "closed_complaints": closed
        },
        "status_distribution": [
            {"name": "Logged", "value": logged},
            {"name": "Analyzing", "value": analyzing},
            {"name": "RCA Completed", "value": rca_completed},
            {"name": "CAPA Approved", "value": capa_approved},
            {"name": "Closed", "value": closed}
        ],
        "severity_distribution": [
            {"name": "Critical", "value": critical, "color": "#ef4444"},
            {"name": "Major", "value": major, "color": "#f59e0b"},
            {"name": "Minor", "value": minor, "color": "#10b981"},
            {"name": "Unclassified", "value": unclassified, "color": "#6b7280"}
        ],
        "product_type_distribution": [
            {"name": "FDF (Finished Dosage Form)", "value": fdf_count},
            {"name": "API (Active Pharma Ingredient)", "value": api_count}
        ]
    }
