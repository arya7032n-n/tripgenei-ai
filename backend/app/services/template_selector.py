from typing import Dict, Any

class TemplateSelector:
    """
    Selects the best PDF template based on the trip's destination, budget, and style.
    """
    
    TEMPLATES = ["editorial", "minimal", "luxury", "scrapbook"]
    
    @staticmethod
    def select_template(final_plan: Dict[str, Any]) -> str:
        # Get trip parameters
        budget = str(final_plan.get("budget", "")).lower()
        destination = str(final_plan.get("destination", "")).lower()
        
        # Simple heuristic selection
        if "luxury" in budget or "high" in budget:
            return "luxury"
        
        if "budget" in budget or "backpack" in budget:
            return "scrapbook"
            
        # City vs Nature heuristics could go here, for now default to minimal or editorial
        if "paris" in destination or "tokyo" in destination or "new york" in destination:
            return "editorial"
            
        return "minimal"
