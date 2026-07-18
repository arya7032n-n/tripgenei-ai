from typing import Dict, Any, List

class ImagePromptService:
    """
    Generates highly specific, cinematic prompts for the PDF templates based on the Travel Plan.
    We only generate 4 specific images to reuse throughout the magazine to maintain cohesion and speed.
    """
    
    @staticmethod
    def generate_prompts(final_plan: Dict[str, Any]) -> Dict[str, str]:
        # Extract destination
        destination = final_plan.get("destination", "a beautiful travel destination")
        
        # Extract a notable attraction, food, and landscape context
        attraction = ImagePromptService._get_top_attraction(final_plan)
        food = ImagePromptService._get_top_food(final_plan)
        
        # Base aesthetic for cohesion
        base_style = "premium travel magazine editorial photography, cinematic lighting, 8k resolution, highly detailed, photorealistic"
        
        return {
            "hero": f"Cinematic wide shot of {destination} skyline or iconic landmark, beautiful lighting, {base_style}",
            "attraction": f"Beautiful close-up architectural shot of {attraction} in {destination}, stunning detail, {base_style}",
            "food": f"Gourmet plating of {food} in {destination}, luxury restaurant setting, depth of field, {base_style}",
            "landscape": f"Breathtaking natural landscape or atmospheric street scene in {destination}, golden hour, {base_style}"
        }

    @staticmethod
    def _get_top_attraction(plan: Dict[str, Any]) -> str:
        # Fallbacks for safety
        itinerary = plan.get("day_wise_itinerary", [])
        for day in itinerary:
            if isinstance(day, str):
                parts = day.split(':')
                content = parts[1].strip() if len(parts) > 1 else day
                activities = content.split(',')
                for activity in activities:
                    if "arrival" not in activity.lower() and "check" not in activity.lower():
                        return activity.strip()
            elif isinstance(day, dict):
                activities = day.get("activities", [])
                for activity in activities:
                    title = activity.get("title", "")
                    if title and "arrival" not in title.lower() and "check" not in title.lower():
                        return title
        return "iconic landmark"

    @staticmethod
    def _get_top_food(plan: Dict[str, Any]) -> str:
        food_recs = plan.get("food_recommendations", [])
        if food_recs:
            if isinstance(food_recs[0], str):
                return food_recs[0].strip()
            elif isinstance(food_recs[0], dict):
                return food_recs[0].get("name", "local traditional cuisine")
        return "local traditional cuisine"
