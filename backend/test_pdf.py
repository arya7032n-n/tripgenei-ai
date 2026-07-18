import asyncio
from app.services.pdf_service import PDFExportService

async def main():
    try:
        final_plan = {
            "destination": "Tokyo",
            "budget": "Moderate",
            "day_wise_itinerary": [
                "Day 1: Arrival"
            ],
            "food_recommendations": [],
            "packing_checklist": [],
            "travelStyle": "Relaxed"
        }
        await PDFExportService.export_pdf(final_plan)
        print("Success")
    except Exception as e:
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    asyncio.run(main())
