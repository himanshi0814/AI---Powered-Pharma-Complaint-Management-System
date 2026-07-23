import datetime
from .database import SessionLocal, engine, Base
from .models import Complaint, AuditLog
from .agent.graph import run_complaint_pipeline
from .agent.state import ComplaintState

def seed_database():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    
    # Check if already seeded
    if db.query(Complaint).count() > 0:
        print("[Seed] Database already contains complaints. Skipping seed.")
        db.close()
        return

    print("[Seed] Seeding realistic Pharma API & FDF customer complaints...")

    sample_complaints = [
        {
            "complaint_number": "CMP-2024-0001",
            "title": "Discolored Dark Specks on Amoxicillin 500mg Capsule Shells",
            "product_name": "Amoxicillin Trihydrate 500mg Capsules",
            "product_type": "FDF",
            "batch_number": "B2024-8891",
            "manufacturing_site": "Hyderabad Facility Unit-2",
            "manufacturing_date": "2024-03-12",
            "expiry_date": "2026-03-11",
            "customer_name": "St. Jude Memorial Hospital Pharmacy",
            "customer_type": "Hospital",
            "received_date": "2024-06-10",
            "incident_date": "2024-06-08",
            "sample_received": True,
            "complaint_text": "Hospital pharmacist reported dark brownish specks inside capsule gelatin shell for batch B2024-8891 upon opening blister foil. Two patients reported slight nausea after administration prior to pharmacy quarantine.",
            "source_document_name": "Hospital_Incident_Report_STJ_8891.pdf"
        },
        {
            "complaint_number": "CMP-2024-0002",
            "title": "Metformin HCl API Related Substance Impurity Assay Exceedance (>0.15%)",
            "product_name": "Metformin Hydrochloride API Grade A",
            "product_type": "API",
            "batch_number": "API-MET-9042",
            "manufacturing_site": "Vizag Chemical Synthesis Unit-1",
            "manufacturing_date": "2024-02-01",
            "expiry_date": "2027-01-31",
            "customer_name": "EuroPharma Formulations BV (Netherlands)",
            "customer_type": "Formulator / B2B",
            "received_date": "2024-06-14",
            "incident_date": "2024-06-12",
            "sample_received": False,
            "complaint_text": "Incoming QC test by formulator customer EuroPharma detected Impurity C peak at 0.18% (USP limit <= 0.10%). Re-testing by customer confirmed out-of-specification result for 500kg bulk drum delivery.",
            "source_document_name": "EuroPharma_COA_Deviation_MET9042.pdf"
        },
        {
            "complaint_number": "CMP-2024-0003",
            "title": "Paracetamol 650mg Tablet Capping and High Friability during Blistering",
            "product_name": "Paracetamol 650mg Extended Release Tablets",
            "product_type": "FDF",
            "batch_number": "B2024-7720",
            "manufacturing_site": "Goa Solid Oral Dosage Unit",
            "manufacturing_date": "2024-04-18",
            "expiry_date": "2026-04-17",
            "customer_name": "Apex Healthcare Wholesale Distributors",
            "customer_type": "Distributor",
            "received_date": "2024-06-18",
            "incident_date": "2024-06-16",
            "sample_received": True,
            "complaint_text": "Distributor reported excessive tablet powder dust inside blister pockets. 12% of inspected blisters contained capped or split tablets with broken crown edges.",
            "source_document_name": "Distributor_QA_Defect_Notice.pdf"
        },
        {
            "complaint_number": "CMP-2024-0004",
            "title": "Duplicate Report: Dark Spotting on Amoxicillin 500mg Capsules",
            "product_name": "Amoxicillin Trihydrate 500mg Capsules",
            "product_type": "FDF",
            "batch_number": "B2024-8891",
            "manufacturing_site": "Hyderabad Facility Unit-2",
            "manufacturing_date": "2024-03-12",
            "expiry_date": "2026-03-11",
            "customer_name": "Metro Central Retail Pharmacy Chain",
            "customer_type": "Pharmacy",
            "received_date": "2024-06-20",
            "incident_date": "2024-06-19",
            "sample_received": True,
            "complaint_text": "Retail store manager returned 4 unit cartons of batch B2024-8891 stating customer returned bottle with black spots on capsule surface.",
            "source_document_name": "Retail_Return_Form_B8891.pdf"
        }
    ]

    for item in sample_complaints:
        comp = Complaint(
            complaint_number=item["complaint_number"],
            title=item["title"],
            product_name=item["product_name"],
            product_type=item["product_type"],
            batch_number=item["batch_number"],
            manufacturing_site=item["manufacturing_site"],
            manufacturing_date=item["manufacturing_date"],
            expiry_date=item["expiry_date"],
            customer_name=item["customer_name"],
            customer_type=item["customer_type"],
            received_date=item["received_date"],
            incident_date=item["incident_date"],
            sample_received=item["sample_received"],
            complaint_text=item["complaint_text"],
            source_document_name=item["source_document_name"],
            status="Analyzing",
            severity="Unclassified",
            five_whys=[],
            fishbone={},
            capa_actions=[],
            agent_logs=[]
        )
        db.add(comp)
        db.commit()
        db.refresh(comp)

        # Run AI Pipeline to populate LangGraph outputs
        past_comps = db.query(Complaint).filter(Complaint.id != comp.id).all()
        past_list = [{"id": p.id, "complaint_number": p.complaint_number, "product_name": p.product_name, "batch_number": p.batch_number, "complaint_text": p.complaint_text} for p in past_comps]
        
        state: ComplaintState = {
            "complaint_id": comp.id,
            "complaint_number": comp.complaint_number,
            "title": comp.title,
            "product_name": comp.product_name,
            "product_type": comp.product_type,
            "batch_number": comp.batch_number,
            "manufacturing_site": comp.manufacturing_site,
            "manufacturing_date": comp.manufacturing_date,
            "expiry_date": comp.expiry_date,
            "customer_name": comp.customer_name,
            "customer_type": comp.customer_type,
            "received_date": comp.received_date,
            "incident_date": comp.incident_date,
            "severity": comp.severity,
            "sample_received": comp.sample_received,
            "complaint_text": comp.complaint_text,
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
        
        res = run_complaint_pipeline(state)

        comp.completeness_score = res.get("completeness_score", 85.0)
        comp.missing_fields = res.get("missing_fields", [])
        comp.severity = res.get("severity", "MAJOR")
        comp.risk_classification = res.get("risk_classification", "MAJOR")
        comp.risk_reasoning = res.get("risk_reasoning", "")
        comp.is_duplicate = res.get("is_duplicate", False)
        comp.duplicate_match_number = res.get("duplicate_match_number")
        comp.duplicate_similarity_score = res.get("duplicate_similarity_score", 0.0)
        comp.duplicate_reasoning = res.get("duplicate_reasoning", "")
        comp.five_whys = res.get("five_whys", [])
        comp.fishbone = res.get("fishbone", {})
        comp.capa_actions = res.get("capa_actions", [])
        comp.investigation_summary = res.get("investigation_summary", "")
        comp.agent_logs = res.get("execution_logs", [])
        comp.status = "RCA Completed"

        audit = AuditLog(
            complaint_id=comp.id,
            action="Seeded & AI Pipeline Analyzed",
            performed_by="Seed Script",
            details=f"Processed complaint {comp.complaint_number}."
        )
        db.add(audit)
        db.commit()

    print("[Seed] Successfully seeded 4 realistic Pharma API/FDF complaints with full LangGraph AI pipeline results.")
    db.close()

if __name__ == "__main__":
    seed_database()
