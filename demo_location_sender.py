import requests
import time

# Demo mobile number and bus info
mobile = "9789580986"
name = "Demo User"
busname = "Demo User"
busno = "TN-01-1234"

# Demo coordinates (change as needed)
coords = [
    (10.8000, 78.7000),
    (10.8010, 78.7010),
    (10.8020, 78.7020),
    (10.8030, 78.7030),
    (10.8040, 78.7040)
]

while True:
    for lat, lng in coords:
        payload = {
            "mobile": mobile,
            "name": name,
            "busname": busname,
            "busno": busno,
            "lat": lat,
            "lng": lng
        }
        try:
            r = requests.post("http://localhost:5000/share-location", json=payload)
            print(f"Sent location: {lat}, {lng} | Status: {r.status_code}")
        except Exception as e:
            print("Error sending location:", e)
        time.sleep(2)
