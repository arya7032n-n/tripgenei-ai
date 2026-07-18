import os
from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse
from typing import Dict, Any

from app.services.pdf_service import PDFExportService

router = APIRouter(
    prefix="/api/pdf",
    tags=["PDF Export"]
)

@router.post("/export")
async def export_pdf(final_plan: Dict[str, Any]):
    """
    Consumes the FinalTravelPlan JSON and returns a premium PDF.
    """
    try:
        pdf_path = await PDFExportService.export_pdf(final_plan)
        
        if not os.path.exists(pdf_path):
            raise HTTPException(status_code=500, detail="PDF generation failed: File not created.")
            
        return FileResponse(
            path=pdf_path,
            media_type="application/pdf",
            filename=f"Travel_Report_{final_plan.get('destination', 'Trip').replace(' ', '_')}.pdf"
        )
    except Exception as e:
        import traceback
        tb = traceback.format_exc()
        raise HTTPException(status_code=500, detail=f"PDF generation failed: {tb}")
