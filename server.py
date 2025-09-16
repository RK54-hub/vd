from flask import Flask, request, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

# In-memory storage for user locations
user_locations = {}

@app.route('/share-location', methods=['POST'])
def share_location():
    data = request.get_json()
    print('Received location:', data)  # Debug print
    mobile = data.get('mobile')
    lat = data.get('lat')
    lng = data.get('lng')
    name = data.get('name')
    busname = data.get('busname')
    busno = data.get('busno')
    if mobile and lat and lng:
        user_locations[mobile] = {
            'lat': lat,
            'lng': lng,
            'name': name,
            'busname': busname,
            'busno': busno
        }
        return jsonify({'status': 'success'})
    return jsonify({'status': 'error', 'message': 'Missing data'}), 400

@app.route('/get-location', methods=['POST'])
def get_location():
    data = request.get_json()
    mobile = data.get('mobile')
    loc = user_locations.get(mobile)
    if loc:
        return jsonify(loc)
    return jsonify({'status': 'error', 'message': 'Location not found'}), 404

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
from flask import Flask, request, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

# In-memory storage for demo (use a database for production)
locations = {}
bus_registrations = {}
active_tracking = set()

@app.route('/share-location', methods=['POST'])
def share_location():
    data = request.get_json()
    mobile = data.get('mobile')
    name = data.get('name')
    lat = data.get('lat')
    lng = data.get('lng')
    busno = data.get('busno', '')  # Accept bus number
    if not all([mobile, name, lat, lng, busno]):
        return jsonify({'error': 'Missing data'}), 400
    locations[mobile] = {
        'name': name,
        'lat': lat,
        'lng': lng,
        'busno': busno
    }
    return jsonify({'status': 'Location updated'})

@app.route('/locations', methods=['GET'])
def get_locations():
    return jsonify({'locations': list(locations.values())})

@app.route('/register-bus', methods=['POST'])
def register_bus():
    data = request.get_json()
    mobile = data.get('mobile')
    name = data.get('name')
    busno = data.get('busno')
    if not all([mobile, name, busno]):
        return jsonify({'error': 'Missing data'}), 400
    bus_registrations[mobile] = {
        'name': name,
        'busno': busno,
        'active': True
    }
    active_tracking.add(mobile)
    return jsonify({'status': 'Bus registered successfully'})

@app.route('/stop-tracking', methods=['POST'])
def stop_tracking():
    data = request.get_json()
    mobile = data.get('mobile')
    if mobile in active_tracking:
        active_tracking.remove(mobile)
        if mobile in locations:
            del locations[mobile]
    return jsonify({'status': 'Tracking stopped'})

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000)
    