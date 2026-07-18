import urllib.request
import json

data = {
    "destination": "london",
    "days": 7,
    "budget": 3000,
    "currency": "USD",
    "travelers": "1",
    "style": "Relaxed",
    "accommodation": "Hotels",
    "food": "Local",
    "interests": ["Nature"]
}

req = urllib.request.Request("http://127.0.0.1:8000/trip/create", method="POST")
req.add_header('Content-Type', 'application/json')
data_bytes = json.dumps(data).encode('utf-8')

try:
    response = urllib.request.urlopen(req, data=data_bytes)
    print("Status:", response.status)
    print("Headers:", response.headers)
    print("Body:", response.read().decode('utf-8'))
except urllib.error.HTTPError as e:
    print("Status:", e.code)
    print("Headers:", e.headers)
    print("Body:", e.read().decode('utf-8'))
