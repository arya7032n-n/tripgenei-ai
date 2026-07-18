import os
from dotenv import load_dotenv
load_dotenv()

print("KEY:", os.getenv("OPENAI_API_KEY"))
print("URL:", os.getenv("OPENAI_BASE_URL"))

from openai import OpenAI

try:
    client = OpenAI(
        api_key=os.getenv("OPENAI_API_KEY"),
        base_url=os.getenv("OPENAI_BASE_URL")
    )
    response = client.chat.completions.create(
        model=os.getenv("MODEL_NAME", "poolside/laguna-m.1:free"),
        messages=[{"role": "user", "content": "Hello"}],
        max_tokens=10
    )
    print("Response:", response.choices[0].message.content)
except Exception as e:
    import traceback
    traceback.print_exc()
