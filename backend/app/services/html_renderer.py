import os
from typing import Dict, Any
from jinja2 import Environment, FileSystemLoader

class HTMLRenderer:
    """
    Renders semantic HTML using Jinja2 templates for the PDF generation.
    Supports modular template themes (e.g. editorial, minimal).
    """
    
    def __init__(self):
        # Setup Jinja environment pointing to the templates directory
        base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
        self.templates_dir = os.path.join(base_dir, "templates")
        
        # We use FileSystemLoader to allow inheritance and includes
        self.env = Environment(loader=FileSystemLoader(self.templates_dir))
        
    def render(self, template_name: str, final_plan: Dict[str, Any], images: Dict[str, str]) -> str:
        """
        Renders the given theme template with the final plan data and generated images.
        
        Args:
            template_name (str): The name of the theme (e.g., 'editorial').
            final_plan (Dict): The parsed JSON travel plan.
            images (Dict): A dictionary of local image paths for the template.
            
        Returns:
            str: The fully rendered HTML string.
        """
        # Load the index.html for the selected theme
        template_path = f"{template_name}/index.html"
        
        try:
            template = self.env.get_template(template_path)
            html_content = template.render(
                plan=final_plan,
                images=images
            )
            return html_content
        except Exception as e:
            # Fallback to minimal if the chosen template fails or doesn't exist
            print(f"Error rendering template {template_name}: {e}. Falling back to 'minimal'.")
            fallback_template = self.env.get_template("minimal/index.html")
            return fallback_template.render(plan=final_plan, images=images)

# Singleton instance
html_renderer = HTMLRenderer()
