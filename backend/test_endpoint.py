import requests
import json

mock_data = {
    "destination": "Tokyo, Japan",
    "budget": "$3,000",
    "travelStyle": "Cultural & Foodie",
    "day_wise_itinerary": [
      "Day 1: Arrival in Tokyo, evening stroll through Shinjuku and welcome dinner at a local Izakaya.",
      "Day 2: Morning visit to Meiji Shrine, afternoon exploring Harajuku fashion, evening at Shibuya Crossing.",
      "Day 3: Day trip to Mount Fuji for breathtaking views and a traditional hot spring experience."
    ],
    "food_recommendations": [
      "Sukiyabashi Jiro for world-class sushi",
      "Ichiran Ramen for the best tonkotsu ramen",
      "Tsukiji Outer Market for fresh seafood street food"
    ],
    "packing_checklist": [
      "Comfortable walking shoes",
      "Universal power adapter",
      "Pocket Wi-Fi (pre-booked)",
      "Light jacket for evenings"
    ]
}

response = requests.post("http://127.0.0.1:8000/api/pdf/export", json=mock_data)
print(f"Status: {response.status_code}")
if response.status_code == 200:
    print(f"Response: [PDF bytes downloaded: {len(response.content)}]")
else:
    print(f"Response: {response.text}")
