import os
from typing import Dict, Any
from playwright.async_api import async_playwright

from .template_selector import TemplateSelector
from .image_prompt_service import ImagePromptService
from .image_generation_service import image_service
from .html_renderer import html_renderer

class PDFExportService:
    """
    Orchestrates the entire PDF export pipeline:
    1. Selects template
    2. Generates image prompts
    3. Fetches/Caches images
    4. Renders HTML
    5. Converts to PDF via Playwright
    """
    
    @staticmethod
    async def export_pdf(final_plan: Dict[str, Any], output_path: str = None) -> str:
        # 1. Select Template
        template = TemplateSelector.select_template(final_plan)
        print(f"Selected Template: {template}")
        
        # 2. Skip Image Generation per user request (Premium Text-Only Theme)
        image_paths = {}
                
        # 3. Render HTML
        html_content = html_renderer.render(template, final_plan, image_paths)
        
        # Determine output path if not provided
        if not output_path:
            base_dir = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
            output_path = os.path.join(base_dir, "travel_report.pdf")
            
        # 5. Convert to PDF via Playwright (Sync in thread to avoid Windows event loop conflicts)
        import asyncio
        await asyncio.to_thread(PDFExportService._run_playwright_sync, html_content, output_path)
            
        return output_path

    @staticmethod
    def _run_playwright_sync(html_content: str, output_path: str):
        from playwright.sync_api import sync_playwright
        with sync_playwright() as p:
            browser = p.chromium.launch(headless=True)
            page = browser.new_page()
            page.set_content(html_content, wait_until="networkidle")
            # Compute the exact height of the rendered content
            scrollHeight = page.evaluate("document.documentElement.scrollHeight")
            
            page.pdf(
                path=output_path,
                width="800px",
                height=f"{scrollHeight}px",
                print_background=True,
                margin={"top": "0px", "right": "0px", "bottom": "0px", "left": "0px"}
            )
            browser.close()

