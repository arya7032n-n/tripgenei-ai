import urllib.parse
import httpx
import os
from .base_provider import BaseProvider

class PollinationsProvider(BaseProvider):
    """
    Default image provider using Pollinations AI.
    Generates images via URL-based prompting.
    """
    
    async def generate_image(self, prompt: str, output_path: str) -> str:
        # Encode the prompt for the URL
        encoded_prompt = urllib.parse.quote(prompt)
        # Using 800x1200 for premium magazine-style portrait photography
        url = f"https://pollinations.ai/p/{encoded_prompt}?width=800&height=1200&nologo=true"
        
        # Make sure the parent directory exists
        os.makedirs(os.path.dirname(output_path), exist_ok=True)
        
        # Download the generated image
        async with httpx.AsyncClient(timeout=45.0) as client:
            response = await client.get(url)
            response.raise_for_status()
            
            with open(output_path, "wb") as f:
                f.write(response.content)
                
        return output_path
