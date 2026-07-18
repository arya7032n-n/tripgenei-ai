from abc import ABC, abstractmethod

class BaseProvider(ABC):
    """
    Abstract base class for all image generation providers.
    Allows interchangeable image generation APIs without modifying the PDF pipeline.
    """
    
    @abstractmethod
    async def generate_image(self, prompt: str, output_path: str) -> str:
        """
        Generates an image from a prompt and saves it to output_path.
        
        Args:
            prompt (str): The cinematic image prompt.
            output_path (str): The absolute path where the image should be saved.
            
        Returns:
            str: The output_path if successful, otherwise raises an Exception.
        """
        pass
