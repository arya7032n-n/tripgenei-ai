import os
import hashlib
from typing import Dict, Type
from .providers.base_provider import BaseProvider
from .providers.pollinations_provider import PollinationsProvider

class ImageGenerationService:
    """
    Manages image generation, provider abstraction, and file caching.
    Ensures identical prompts do not trigger redundant API calls.
    """
    
    def __init__(self, cache_dir: str = None):
        if cache_dir is None:
            # Default to backend/generated_images
            base_dir = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
            self.cache_dir = os.path.join(base_dir, "generated_images")
        else:
            self.cache_dir = cache_dir
            
        os.makedirs(self.cache_dir, exist_ok=True)
        
        # Default provider
        self.provider: BaseProvider = PollinationsProvider()
        
    def set_provider(self, provider: BaseProvider):
        self.provider = provider
        
    def _generate_cache_filename(self, prompt: str) -> str:
        """Generates a stable, unique filename based on the prompt."""
        # Use MD5 hash of the prompt to create a predictable filename
        prompt_hash = hashlib.md5(prompt.encode('utf-8')).hexdigest()
        return f"img_{prompt_hash}.jpg"
        
    def _get_cache_path(self, prompt: str) -> str:
        filename = self._generate_cache_filename(prompt)
        return os.path.join(self.cache_dir, filename)
        
    async def get_or_generate_image(self, prompt: str) -> str:
        """
        Checks cache for the prompt. If it exists, returns the local path.
        Otherwise, generates it using the active provider, saves it, and returns the path.
        Returns a fallback placeholder URL or path if generation completely fails.
        """
        output_path = self._get_cache_path(prompt)
        
        # Check cache
        if os.path.exists(output_path):
            print(f"CACHE HIT: Image for prompt '{prompt[:30]}...' found at {output_path}")
            return output_path
            
        # Generate new image
        print(f"CACHE MISS: Generating image for prompt '{prompt[:30]}...'")
        try:
            await self.provider.generate_image(prompt, output_path)
            return output_path
        except Exception as e:
            print(f"ERROR generating image: {str(e)}")
            # If it fails, we shouldn't block the PDF generation. 
            # Return a reliable remote fallback for Playwright to render
            fallback_seed = hashlib.md5(prompt.encode('utf-8')).hexdigest()[:8]
            return f"https://picsum.photos/seed/{fallback_seed}/800/1200"

# Create a singleton instance for the app
image_service = ImageGenerationService()
