// --- Track Mobile Feature ---
document.addEventListener('DOMContentLoaded', function() {
  var trackMobileBtn = document.getElementById('track-mobile-btn');
  var trackMobileForm = document.getElementById('track-mobile-form');
  var trackMobileInput = document.getElementById('track-mobile-input');
  var trackMobileSubmitBtn = document.getElementById('track-mobile-submit-btn');
  var trackMobileCloseBtn = document.getElementById('track-mobile-close-btn');
  var entryLoadingStatus = document.getElementById('entry-loading-status');
  let trackMobileInterval = null;
  if (trackMobileBtn && trackMobileForm) {
    trackMobileBtn.addEventListener('click', function() {
      trackMobileForm.style.display = 'flex';
    });
  }
  if (trackMobileCloseBtn && trackMobileForm) {
    trackMobileCloseBtn.addEventListener('click', function() {
      trackMobileForm.style.display = 'none';
      entryLoadingStatus.style.display = 'none';
      if (trackMobileInterval) clearInterval(trackMobileInterval);
      if (window.trackMobileMarker && window.map) {
        window.map.removeLayer(window.trackMobileMarker);
        window.trackMobileMarker = null;
      }
    });
  }
  if (trackMobileSubmitBtn && trackMobileInput) {
    trackMobileSubmitBtn.addEventListener('click', function() {
      const mobile = trackMobileInput.value.trim();
      if (!mobile) {
        alert('Please enter a mobile number to track.');
        return;
      }
      trackMobileForm.style.display = 'none';
      entryLoadingStatus.textContent = 'Loading...';
      entryLoadingStatus.style.display = 'block';
      if (trackMobileInterval) clearInterval(trackMobileInterval);
      trackMobileInterval = setInterval(function() {
        fetch('http://localhost:5000/get-location', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ mobile })
        })
        .then(res => res.json())
        .then(data => {
          if (data.lat && data.lng && window.map) {
            if (window.trackMobileMarker) {
              window.trackMobileMarker.setLatLng([data.lat, data.lng]);
            } else {
              window.trackMobileMarker = L.marker([data.lat, data.lng], {title: 'Tracked Mobile', icon: L.icon({iconUrl: 'bus.jpeg', iconSize: [32, 32], iconAnchor: [16, 32]})}).addTo(window.map);
              window.trackMobileMarker.bindPopup(`<b>${data.name || ''}</b><br>Mobile: ${mobile}<br>Bus: ${data.busname || ''}<br>Bus No: ${data.busno || ''}`);
            }
            entryLoadingStatus.textContent = `Tracking mobile: ${mobile}`;
          } else {
            entryLoadingStatus.textContent = 'Waiting for location update...';
          }
        })
        .catch(() => {
          entryLoadingStatus.textContent = 'Unable to fetch location.';
        });
      }, 2000);
    });
  }
});
// --- Bus Entry Feature ---
document.addEventListener('DOMContentLoaded', function() {
  var busEntryBtn = document.getElementById('bus-entry-btn');
  var busEntryForm = document.getElementById('bus-entry-form');
  var entrySubmitBtn = document.getElementById('entry-submit-btn');
  var entryLogoutBtn = document.getElementById('entry-logout-btn');
  var entryLoadingStatus = document.getElementById('entry-loading-status');
  var entryMobileInput = document.getElementById('entry-mobile');
  var entryNameInput = document.getElementById('entry-name');
  var entryBusNameInput = document.getElementById('entry-busname');
  var entryBusNoInput = document.getElementById('entry-busno');
  let entryTrackingInterval = null;
  let entryMobile = null;

  if (busEntryBtn && busEntryForm) {
    busEntryBtn.addEventListener('click', function() {
      busEntryForm.style.display = 'flex';
    });
  }
  if (entryLogoutBtn) {
    entryLogoutBtn.addEventListener('click', function() {
      busEntryForm.style.display = 'none';
      entryLoadingStatus.style.display = 'none';
      entryMobile = null;
      if (entryTrackingInterval) clearInterval(entryTrackingInterval);
      // Remove marker if needed
      if (window.entryLiveMarker && window.map) {
        window.map.removeLayer(window.entryLiveMarker);
        window.entryLiveMarker = null;
      }
    });
  }
  if (entrySubmitBtn) {
    entrySubmitBtn.addEventListener('click', function() {
      const name = entryNameInput.value.trim();
      const mobile = entryMobileInput.value.trim();
      const busname = entryBusNameInput.value.trim();
      const busno = entryBusNoInput.value.trim();
      if (!name || !mobile || !busname || !busno) {
        alert('Please fill all fields.');
        return;
      }
      entryLoadingStatus.textContent = 'Loading...';
      entryLoadingStatus.style.display = 'block';
      busEntryForm.style.display = 'none';
      entryMobile = mobile;
      // Start live location tracking
      if (entryTrackingInterval) clearInterval(entryTrackingInterval);
      // Send location to backend and fetch live location for tracking
      entryTrackingInterval = setInterval(function() {
        if (navigator.geolocation) {
          navigator.geolocation.getCurrentPosition(function(pos) {
            const lat = pos.coords.latitude;
            const lng = pos.coords.longitude;
            // Send location to Python backend
            fetch('http://localhost:5000/share-location', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ name, mobile, busname, busno, lat, lng })
            });
          });
          // Fetch latest location for this mobile number from backend
          fetch('http://localhost:5000/get-location', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ mobile })
          })
          .then(res => res.json())
          .then(data => {
            if (data.lat && data.lng && window.map) {
              if (window.entryLiveMarker) {
                window.entryLiveMarker.setLatLng([data.lat, data.lng]);
              } else {
                window.entryLiveMarker = L.marker([data.lat, data.lng], {title: 'Bus: ' + busname + ' (' + busno + ')', icon: L.icon({iconUrl: 'bus.jpeg', iconSize: [32, 32], iconAnchor: [16, 32]})}).addTo(window.map);
                window.entryLiveMarker.bindPopup(`<b>${name}</b><br>Mobile: ${mobile}<br>Bus: ${busname}<br>Bus No: ${busno}`);
              }
              entryLoadingStatus.textContent = `Tracking bus for mobile: ${mobile}`;
            } else {
              entryLoadingStatus.textContent = 'Waiting for location update...';
            }
          })
          .catch(() => {
            entryLoadingStatus.textContent = 'Unable to fetch location.';
          });
        } else {
          entryLoadingStatus.textContent = 'Geolocation not supported.';
        }
      }, 2000);
    });
  }
});
// --- Dashboard logic: Hide all content until login ---
document.addEventListener('DOMContentLoaded', function() {
	const dashboard = document.getElementById('dashboard-overlay');
	const mainApp = document.getElementById('main-app-content');
	const loginBtn = document.getElementById('login-btn');
	if (dashboard && mainApp && loginBtn) {
		mainApp.style.display = 'none';
		dashboard.style.display = 'flex';
		loginBtn.addEventListener('click', function() {
			dashboard.style.display = 'none';
			mainApp.style.display = '';
		});
	}
});
// --- Slide Bar (Sidebar) Logic for #search-bar ---
document.addEventListener('DOMContentLoaded', function() {
  const searchBar = document.getElementById('search-bar');
  const openBtn = document.getElementById('open-search-bar-btn');
  const overlay = document.getElementById('search-bar-overlay');
  // Sidebar close function
  function closeSidebar() {
    if (searchBar && overlay) {
      searchBar.style.transform = 'translateX(-100%)';
      overlay.style.display = 'none';
    }
  }
  if (searchBar && openBtn && overlay) {
    openBtn.addEventListener('click', function() {
      searchBar.style.transform = 'translateX(0)';
      overlay.style.display = 'block';
    });
    overlay.addEventListener('click', closeSidebar);
    // Attach closeSidebar to all sidebar buttons
    [
      'route-btn',
      'search-btn',
      'server-data-btn',
      'satellite-view-btn',
      'tilt-map-btn'
    ].forEach(function(id) {
      const btn = document.getElementById(id);
      if (btn) {
        btn.addEventListener('click', closeSidebar);
      }
    });
  }
});
// --- Map Tilt Feature ---
const tiltMapBtn = document.getElementById('tilt-map-btn');
const mapDiv = document.getElementById('map');
let isTilted = false;
if (tiltMapBtn && mapDiv) {
	tiltMapBtn.addEventListener('click', function() {
		isTilted = !isTilted;
		if (isTilted) {
			mapDiv.style.transform = 'perspective(800px) rotateX(30deg)';
			tiltMapBtn.textContent = 'Untilt';
		} else {
			mapDiv.style.transform = '';
			tiltMapBtn.textContent = 'Tilt';
		}
	});
}
// --- Route Search Feature: FROM and TO input, show shortest route with blue line and markers ---
const routeBtn = document.getElementById('route-btn');
const fromInput = document.getElementById('from-input');
const toInput = document.getElementById('to-input');
const routeInfo = document.getElementById('route-info');
const distanceSpan = document.getElementById('distance');
const durationSpan = document.getElementById('duration');
let routeLine = null;
let fromMarker = null;
let toMarker = null;
if (routeBtn && fromInput && toInput) {
  routeBtn.addEventListener('click', function() {
    let fromQuery = fromInput.value.trim();
    let toQuery = toInput.value.trim();
    if (!fromQuery || !toQuery) {
      info.textContent = 'Please enter both FROM and TO locations.';
      return;
    }
    info.textContent = 'Finding route...';
    // Helper: parse coordinates if user enters them directly
    function parseCoords(str) {
      const m = str.match(/^[\s]*(-?\d+(?:\.\d+)?),[\s]*(-?\d+(?:\.\d+)?)[\s]*$/);
      return m ? [parseFloat(m[1]), parseFloat(m[2])] : null;
    }
    let fromPromise = null;
    let toPromise = null;
    const fromCoordsParsed = parseCoords(fromQuery);
    const toCoordsParsed = parseCoords(toQuery);
    if (fromCoordsParsed) {
      fromPromise = Promise.resolve(fromCoordsParsed);
    } else {
      fromPromise = geocodeLocation(fromQuery);
    }
    if (toCoordsParsed) {
      toPromise = Promise.resolve(toCoordsParsed);
    } else {
      toPromise = geocodeLocation(toQuery);
    }
    Promise.all([fromPromise, toPromise]).then(([fromCoords, toCoords]) => {
      // Remove old markers/route
      if (routeLine) { map.removeLayer(routeLine); routeLine = null; }
      if (fromMarker) { map.removeLayer(fromMarker); fromMarker = null; }
      if (toMarker) { map.removeLayer(toMarker); toMarker = null; }
      // Add new markers
      fromMarker = L.marker(fromCoords, {title: 'From'}).addTo(map);
      toMarker = L.marker(toCoords, {title: 'To'}).addTo(map);
      // Request route from OSRM
      const url = `https://router.project-osrm.org/route/v1/driving/${fromCoords[1]},${fromCoords[0]};${toCoords[1]},${toCoords[0]}?overview=full&geometries=geojson`;
      fetch(url)
        .then(res => res.json())
        .then(data => {
          if (data.routes && data.routes.length > 0) {
            const route = data.routes[0];
            const coords = route.geometry.coordinates.map(c => [c[1], c[0]]);
            routeLine = L.polyline(coords, {color: 'blue', weight: 5, opacity: 0.8}).addTo(map);
            map.fitBounds(routeLine.getBounds(), {padding: [40, 40]});
            // Show distance and duration
            const distKm = (route.distance / 1000).toFixed(2);
            const durationMin = Math.round(route.duration / 60);
            let durationText = '';
            if (durationMin >= 60) {
              const hours = Math.floor(durationMin / 60);
              const mins = durationMin % 60;
              durationText = `Time: ${hours} hr${hours > 1 ? 's' : ''}${mins > 0 ? ' ' + mins + ' min' : ''}`;
            } else {
              durationText = `Time: ${durationMin} min`;
            }
            distanceSpan.textContent = `Distance: ${distKm} km`;
            durationSpan.textContent = durationText;
            routeInfo.style.display = 'flex';
            info.textContent = 'Route found!';
          } else {
            info.textContent = 'No route found.';
            routeInfo.style.display = 'none';
          }
        })
        .catch(() => {
          info.textContent = 'Error fetching route.';
          routeInfo.style.display = 'none';
        });
    }).catch(err => {
      info.textContent = err.message;
      routeInfo.style.display = 'none';
    });
  });
}

// --- Geocode a location name to coordinates using Nominatim ---
function geocodeLocation(query) {
  return fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}`)
    .then(res => res.json())
    .then(data => {
      if (data && data.length > 0) {
        return [parseFloat(data[0].lat), parseFloat(data[0].lon)];
      } else {
        throw new Error('Location not found: ' + query);
      }
    });
}

// --- Map Initialization after Login ---
let mapInitialized = false;
// --- Move Leaflet zoom control to bottom right ---
function initializeMap() { 
  if (mapInitialized) return;
  mapInitialized = true;
window.map = L.map('map', { zoomControl: false, dragging: true, touchZoom: true, scrollWheelZoom: true, doubleClickZoom: true, boxZoom: true, keyboard: true }).setView([20.5937, 78.9629], 5);  // Centered on India

  // Add permanent marker for Kottapattu Bus Stop after map is created
  if (window.map && typeof L !== 'undefined') {
    const busIcon = L.icon({
      iconUrl: 'bus.jpeg',
      iconSize: [25, 25],
      iconAnchor: [16, 32],
      popupAnchor: [0, -32]
    });
    const marker = L.marker([10.77534, 78.70338], {
      title: 'Kottapattu Bus Stop',
      icon: busIcon
    }).addTo(window.map)
      .bindPopup( '<b>Kottapattu Bus Stop</b>');
    window.map.setView([10.77534, 78.70338], 16);

      //Airport
      const trichyAirportMarker = L.marker([10.76007, 78.70656], {
      title: 'Trichy International Airport Bus Stop',
      icon: busIcon
    }).addTo(window.map)
      .bindPopup('<b>Trichy International Airport Bus Stop');
    window.map.setView([10.76007, 78.70338], 16);
    //subramaniyapuram
          
      const subramaniyapuramMarker = L.marker([10.78576, 78.6990], {
      title: 'subramaniyapuram Bus Stop',
      icon: busIcon
    }).addTo(window.map)
      .bindPopup('<b>subramaniyapuram Bus Stop</b><br>');
    window.map.setView([10.78576, 78.6990], 16);
    
    //jailcorner
          const jailcornerMarker = L.marker([10.78176, 78.70161], {
      title: 'jailcorner Bus Stop',
      icon: busIcon
    }).addTo(window.map)
      .bindPopup('<b>jail corner Bus Stop</b><br>');
    window.map.setView([10.78176, 78.70161], 16);

    //morisecity
              const morisecityMarker = L.marker([10.74698, 78.71284], {
      title: 'morisecity Bus Stop',
      icon: busIcon
    }).addTo(window.map)
      .bindPopup('<b>morise city Bus Stop</b><br>');
    window.map.setView([10.74698, 78.71284], 16);

    //Thruverilchypatti
                  const ThruverilchypattiMarker = L.marker([10.74319, 78.71471], {
      title: 'Thruverilchypatti Bus Stop',
      icon: busIcon
    }).addTo(window.map)
      .bindPopup('<b>Thruverilchypatti Bus Stop</b><br>');
    window.map.setView([10.74319, 78.71471], 16);
    //gundur
     const gundurMarker = L.marker([10.73466, 78.71697], {
      title: 'gundur Bus Stop',
      icon: busIcon
    }).addTo(window.map)
      .bindPopup('<b>gundur Bus Stop</b><br>');
    window.map.setView([10.73466, 78.71697], 16);
    //M.I.E.T
         const MIETMarker = L.marker([10.72921, 78.71883], {
      title: 'MIET Bus Stop',
      icon: busIcon
    }).addTo(window.map)
      .bindPopup('<b>M.I.E.T Bus Stop</b><br>');
    window.map.setView([10.72921, 78.71883], 16);
    //Mathurroundanam
             const MathurroundanamMarker = L.marker([10.71663, 78.72332], {
      title: 'Mathurroundanam Bus Stop',
      icon: busIcon
    }).addTo(window.map)
      .bindPopup('<b>Mathur roundanam Bus Stop</b><br>');
    window.map.setView([10.71663, 78.72332], 16);
    //palayapolicestation
             const palayapolicestationMarker = L.marker([10.71184, 78.72506], {
      title: 'palayapolicestation Bus Stop',
      icon: busIcon
    }).addTo(window.map)
      .bindPopup('<b>palayapolicestation Bus Stop</b><br>');
    window.map.setView([10.71184, 78.72506], 16);
 //AavurRoad
     const AavurRoadMarker = L.marker([10.70627, 78.72744], {
      title: 'AavurRoad Bus Stop',
      icon: busIcon
    }).addTo(window.map)
      .bindPopup('<b>AavurRoad Bus Stop</b><br>');
    window.map.setView([10.70627, 78.72744], 16);
 //Thenampillai
     const ThenampillaiMarker = L.marker([10.69928, 78.73234], {
      title: 'Thenampillai Bus Stop',
      icon: busIcon
    }).addTo(window.map)
      .bindPopup('<b>Thenampillai Bus Stop</b><br>');
    window.map.setView([10.69928, 78.73234], 16);

//Kainangkarai
     const KainangkaraiMarker = L.marker([10.68845, 78.73592], {
      title: 'Kainangkarai Bus Stop',
      icon: busIcon
    }).addTo(window.map)
      .bindPopup('<b>Kainangkarai Bus Stop</b><br>');
    window.map.setView([10.68845, 78.73592], 16);

    //Mandaiyursalai

         const MandaiyursalaiMarker = L.marker([10.66168, 78.74036], {
      title: 'Mandaiyursalai Bus Stop',
      icon: busIcon
    }).addTo(window.map)
      .bindPopup('<b>Mandaiyursalai Bus Stop</b><br>');
    window.map.setView([10.66168, 78.74036], 16);

//AnnaUniversity
         const AnnaUniversityMarker = L.marker([10.65754, 78.74086], {
      title: 'AnnaUniversity Bus Stop',
      icon: busIcon
    }).addTo(window.map)
      .bindPopup('<b>AnnaUniversity Bus Stop</b><br>');
    window.map.setView([10.65754, 78.74086], 16);
    
//Suriya
         const SuriyaMarker = L.marker([10.65223, 78.74200], {
      title: 'Suriya Bus Stop',
      icon: busIcon
    }).addTo(window.map)
      .bindPopup('<b>Suriya Bus Stop</b><br>');
    window.map.setView([10.65223, 78.74200], 16);

//Seplanthopu
         const SeplanthopuMarker = L.marker([10.64558, 78.74334], {
      title: 'Seplanthopu Bus Stop',
      icon: busIcon
    }).addTo(window.map)
      .bindPopup('<b>Seplanthopu Bus Stop</b><br>');
    window.map.setView([10.64558, 78.74334], 16);


//Veerampatti

         const VeerampattiMarker = L.marker([10.63925, 78.74531], {
      title: 'Veerampattiu Bus Stop',
      icon: busIcon
    }).addTo(window.map)
      .bindPopup('<b>Veerampatti Bus Stop</b><br>');
    window.map.setView([10.63925, 78.74531], 16);


      //Nallur

             const NallurMarker = L.marker([10.63184, 78.74766], {
      title: 'Nallur Bus Stop',
      icon: busIcon
    }).addTo(window.map)
      .bindPopup('<b>Nallur Bus Stop</b><br>');
    window.map.setView([10.63184, 78.74766], 16);


        //NallurToll
 const NallurtollMarker = L.marker([10.62721, 78.74752], {
      title: 'NallurToll Bus Stop',
      icon: busIcon
    }).addTo(window.map)
      .bindPopup('<b>NallurToll Bus Stop</b><br>');
    window.map.setView([10.62721, 78.74752], 16);

        //Pallikudam
     const PallikudamMarker = L.marker([10.61147, 78.75929], {
      title: 'Pallikudam Bus Stop',
      icon: busIcon
    }).addTo(window.map)
      .bindPopup('<b>Kalamavur Pallikudam Bus Stop</b><br>');
    window.map.setView([10.61147, 78.75929], 16);
//Kalamavur
             const KalamavurgateMarker = L.marker([10.60022, 78.76188], {
      title: 'Kalamavurgate Bus Stop',
      icon: busIcon
    }).addTo(window.map)
      .bindPopup('<b>Kalamavurgate Bus Stop</b><br>');
    window.map.setView([10.60022, 78.76188], 16);


        //Mookambigai Collage Of Engineering
    const MookambigaiCollageOfEngineeringMarker = L.marker([10.59515, 78.76586], {
      title: 'Mookambigai Collage Of Engineering Bus Stop',
      icon: busIcon
    }).addTo(window.map)
      .bindPopup('<b>Mookambigai Collage Of Engineering Bus Stop</b><br>');
    window.map.setView([10.59515, 78.76586], 16);
    //puthu Theru
          const puthuTheruMarker = L.marker([10.75032, 78.71121], {
      title: 'puthu Theru  Bus Stop',
      icon: busIcon
    }).addTo(window.map)
      .bindPopup('<b>puthu Theru Bus Stop</b> <br> <b> Arrival Bus Names:K1,128 <br>LRS,RRS,CVS,VMT,RSH.');
    window.map.setView([10.75032, 78.71121], 16);


    //Barathidasan university
    const bduMarker = L.marker([10.67806, 78.73773], {
      title: 'Bharathidasan University Bus Stop',
      icon: busIcon
    }).addTo(window.map)
      .bindPopup('<b>Bharathidasan University Bus Stop');
      
      
  }

  // Always enable dragging and zooming
  window.map.dragging.enable();
  window.map.touchZoom.enable();
  window.map.scrollWheelZoom.enable();
  window.map.doubleClickZoom.enable();
  window.map.boxZoom.enable();
  window.map.keyboard.enable();
  const osmTileLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '© OpenStreetMap contributors'
  });
  osmTileLayer.addTo(window.map);
  // Add zoom control to bottom right
  L.control.zoom({ position: 'bottomright' }).addTo(window.map);

  // --- Satellite View Feature (after map creation) ---
  const satelliteViewBtn = document.getElementById('satellite-view-btn');
  let normalTileLayer = osmTileLayer;
  let satelliteTileLayer = null;
  let satelliteLabelsLayer = null;
  let isSatellite = false;
  if (satelliteViewBtn) {
    satelliteViewBtn.addEventListener('click', function() {
      if (!isSatellite) {
        if (!satelliteTileLayer) {
          satelliteTileLayer = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
            maxZoom: 19,
            attribution: 'Tiles © Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community'
          });
        }
        if (!satelliteLabelsLayer) {
          satelliteLabelsLayer = L.tileLayer('https://services.arcgisonline.com/arcgis/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}', {
            maxZoom: 19,
            attribution: 'Labels © Esri',
            pane: 'overlayPane',
            opacity: 1.0
          });
        }
        window.map.removeLayer(normalTileLayer);
        satelliteTileLayer.addTo(window.map);
        satelliteLabelsLayer.addTo(window.map);
        satelliteViewBtn.textContent = 'Normal View';
        isSatellite = true;
      } else {
        window.map.removeLayer(satelliteTileLayer);
        if (satelliteLabelsLayer) window.map.removeLayer(satelliteLabelsLayer);
        normalTileLayer.addTo(window.map);
        satelliteViewBtn.textContent = 'Satellite View';
        isSatellite = false;
      }
    });
  }
	
  // Improved Geolocation tracking
  function handlePosition(pos) {
    var lat = pos.coords.latitude;
    var lng = pos.coords.longitude;
    var accuracy = pos.coords.accuracy;
    window.updatePosition(lat, lng, accuracy);
  }
  function handleError(err) {
    let message = '';
    switch (err.code) {
      case err.PERMISSION_DENIED:
        message = 'Location permission denied. Please allow location access.';
        break;
      case err.POSITION_UNAVAILABLE:
        message = 'Location information is unavailable.';
        break;
      case err.TIMEOUT:
        message = 'Location request timed out. Try again.';
        break;
      default:
        message = 'An unknown error occurred.';
    }
    window.info.textContent = 'Geolocation error: ' + message;
  }
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(handlePosition, handleError, {
      enableHighAccuracy: true,
      timeout: 15000,
      maximumAge: 0
    });
    navigator.geolocation.watchPosition(handlePosition, handleError, {
      enableHighAccuracy: true,
      timeout: 15000,
      maximumAge: 0
    });
  }
}
// Patch login logic to initialize map after login
(function() {
  
  const dashboard = document.getElementById('dashboard-overlay');
  const mainApp = document.getElementById('main-app-content');
  const loginBtn = document.getElementById('login-btn');
  if (dashboard && mainApp && loginBtn) {
    loginBtn.addEventListener('click', function() {
      setTimeout(initializeMap, 100); // Wait for DOM to show map div
    });
  }
})();

// --- Search and Fix Location Features ---
let searchMarker = null;
const searchBtn = document.getElementById('search-btn');
const locationInput = document.getElementById('location-input');
const fixLocationBtn = document.getElementById('fix-location-btn');

// Search location and mark it
searchBtn.addEventListener('click', function() {
	const query = locationInput.value.trim();
	if (!query) {
		info.textContent = 'Please enter a location to search.';
		return;
	}
	info.textContent = 'Searching for "' + query + '"...';
	fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}`)
		.then(res => res.json())
		.then(data => {
			if (data && data.length > 0) {
				const lat = parseFloat(data[0].lat);
				const lon = parseFloat(data[0].lon);
				if (searchMarker) {
					searchMarker.setLatLng([lat, lon]);
				} else {
					searchMarker = L.marker([lat, lon], {title: query, icon: L.icon({iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png', iconAnchor: [12, 41]})}).addTo(map);
				}
				searchMarker.bindPopup('Searched Location: ' + query).openPopup();
				map.setView([lat, lon], 16);
				info.textContent = `Found: ${query} (Lat: ${lat.toFixed(5)}, Lng: ${lon.toFixed(5)})`;
			} else {
				info.textContent = 'Location not found.';
			}
		})
		.catch(() => {
			info.textContent = 'Error searching for location.';
		});
});

// Fix to user's current location
fixLocationBtn.addEventListener('click', function() {
    if (window.marker && window.map) {
      window.map.setView(window.marker.getLatLng(), 16);
      if (window.marker.openPopup) window.marker.openPopup();
      if (window.info) window.info.textContent = 'Centered on your current location.';
	} else {
      if (window.info) window.info.textContent = 'Current location not available yet.';
	}
});

// --- Share My Location Dialog Feature ---
const shareStatusBar = document.getElementById('share-status-bar');
const shareLocationBtn = document.getElementById('share-location-btn');
const shareLocationDialog = document.getElementById('share-location-dialog');
const connectDeviceBtn = document.getElementById('connect-device-btn');
const shareLocationNameInput = document.getElementById('share-location-name');
const closeShareDialogBtn = document.getElementById('close-share-dialog-btn');

if (shareLocationBtn && shareLocationDialog && connectDeviceBtn && closeShareDialogBtn) {
    shareLocationBtn.addEventListener('click', function() {
        shareLocationDialog.style.display = 'flex';
    });

    closeShareDialogBtn.addEventListener('click', function() {
        shareLocationDialog.style.display = 'none';
    });

    connectDeviceBtn.addEventListener('click', function() {
		shareLocationDialog.style.display = 'none';
		const locationName = shareLocationNameInput ? shareLocationNameInput.value.trim() : '';
		if (shareStatusBar) {
			shareStatusBar.style.display = 'block';
			shareStatusBar.textContent = 'Status: Connecting...';
		}
		if (navigator.geolocation) {
			navigator.geolocation.getCurrentPosition(function(pos) {
				const lat = pos.coords.latitude;
				const lng = pos.coords.longitude;
				// Show on map (Leaflet)
				const markerTitle = locationName || 'Shared Location';
				L.marker([lat, lng], {title: markerTitle}).addTo(map)
					.bindPopup(`${markerTitle}<br>Lat: ${lat.toFixed(5)}<br>Lng: ${lng.toFixed(5)}`).openPopup();
				if (typeof info !== 'undefined') {
					info.textContent = `Shared location: ${markerTitle} (Lat ${lat.toFixed(5)}, Lng ${lng.toFixed(5)})`;
				}
				if (shareStatusBar) {
					shareStatusBar.textContent = 'Status: Location shared!';
				}
				// Optionally, send this location to your server here
			}, function(err) {
				if (typeof info !== 'undefined') {
					info.textContent = 'Error getting location: ' + err.message;
				}
				if (shareStatusBar) {
					shareStatusBar.textContent = 'Status: Error sharing location.';
				}
			});
		} else {
			if (typeof info !== 'undefined') {
				info.textContent = 'Geolocation is not supported by your browser.';
			}
			if (shareStatusBar) {
				shareStatusBar.textContent = 'Status: Geolocation not supported.';
			}
		}
    });
}

// --- Server Data Dialog Feature ---
const serverDataBtn = document.getElementById('server-data-btn');
const serverDataDialog = document.getElementById('server-data-dialog');
const serverPasswordInput = document.getElementById('server-password');
const serverDataSubmitBtn = document.getElementById('server-data-submit-btn');
const serverDataCancelBtn = document.getElementById('server-data-cancel-btn');
const serverDataResult = document.getElementById('server-data-result');

if (serverDataBtn && serverDataDialog && serverPasswordInput && serverDataSubmitBtn && serverDataCancelBtn && serverDataResult) {
    serverDataBtn.addEventListener('click', function() {
        serverDataDialog.style.display = 'flex';
        serverPasswordInput.value = '';
        serverDataResult.innerHTML = '';
    });

    serverDataCancelBtn.addEventListener('click', function() {
        serverDataDialog.style.display = 'none';
        serverDataResult.innerHTML = '';
    });

    serverDataSubmitBtn.addEventListener('click', function() {
        const password = serverPasswordInput.value.trim();
        serverDataResult.innerHTML = '<span style="color:#888;">Loading...</span>';
        fetch('http://localhost:3000/view-locations', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({ password })
        })
        .then(res => res.json())
        .then(data => {
      if (data.error) {
        serverDataResult.innerHTML = '<span style="color:red;">' + data.error + '</span>';
      } else {
        // Store password in sessionStorage and redirect to new page
        sessionStorage.setItem('serverDataPassword', password);
        window.location.href = 'server-data.html';
      }
        })
        .catch(() => {
            serverDataResult.innerHTML = '<span style="color:red;">Server error.</span>';
        });
    });
}

// --- Live Location Sharing and Tracking ---

let liveShareInterval = null;
let liveFetchInterval = null;
let allUserMarkers = {};


let myName = null;


// --- Persistent Live Tracking State ---
function saveLiveShareState(name, mobile) {
	localStorage.setItem('liveShareState', JSON.stringify({ name, mobile }));
}
function clearLiveShareState() {
	localStorage.removeItem('liveShareState');
}
function getLiveShareState() {
	const state = localStorage.getItem('liveShareState');
	return state ? JSON.parse(state) : null;
}


function startLiveLocationSharing(name, mobile) {
	myMobile = mobile;
	myName = name;
	saveLiveShareState(name, mobile);
	if (liveShareInterval) clearInterval(liveShareInterval);
	liveShareInterval = setInterval(() => {
		if (navigator.geolocation) {
			navigator.geolocation.getCurrentPosition(function(pos) {
				const lat = pos.coords.latitude;
				const lng = pos.coords.longitude;
				fetch('http://172.18.176.1:3000/share-location', {
					method: 'POST',
					headers: {'Content-Type': 'application/json'},
					body: JSON.stringify({ name, mobile, lat, lng })
				});
			});
		}
	}, 2000); // every 2 seconds
}


function stopLiveLocationSharing() {
	if (liveShareInterval) clearInterval(liveShareInterval);
	clearLiveShareState();
}


function startLiveMapUpdates() {
	if (liveFetchInterval) clearInterval(liveFetchInterval);
	liveFetchInterval = setInterval(() => {
		fetch('http://172.18.176.1:3000/view-locations', {
			method: 'POST',
			headers: {'Content-Type': 'application/json'},
			body: JSON.stringify({ password: 'local' })
		})
		.then(res => res.json())
		.then(data => {
			// Remove all old markers from the map
			Object.values(allUserMarkers).forEach(marker => {
				if (marker && map.hasLayer(marker)) map.removeLayer(marker);
			});
			allUserMarkers = {};
			if (data.locations) {
				// Add new markers
				data.locations.forEach(loc => {
					let markerLabel = loc.name;
					let marker;
					if (myMobile && loc.mobile === myMobile) {
						markerLabel = 'You';
						marker = L.marker([loc.lat, loc.lng], {title: markerLabel, icon: L.icon({iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-red.png', iconAnchor: [12, 41]})});
						marker.bindPopup(`<b>You</b><br>Lat: ${loc.lat}<br>Lng: ${loc.lng}<br>Time: ${loc.time}`);
						myLiveMarker = marker;
					} else {
						marker = L.marker([loc.lat, loc.lng], {title: markerLabel});
						marker.bindPopup(`<b>${loc.name}</b><br>Lat: ${loc.lat}<br>Lng: ${loc.lng}<br>Time: ${loc.time}`);
					}
					marker.addTo(map);
					allUserMarkers[loc.mobile] = marker;
				});
			}
		});
	}, 2000); // every 2 seconds
}

function stopLiveMapUpdates() {
    if (liveFetchInterval) clearInterval(liveFetchInterval);
    for (let key in allUserMarkers) {
        map.removeLayer(allUserMarkers[key]);
    }
    allUserMarkers = {};
}


// --- Auto-start live map updates for all users ---
document.addEventListener('DOMContentLoaded', function() {
	startLiveMapUpdates();
	// Auto-resume live sharing if state exists
	const state = getLiveShareState();
	if (state && state.name && state.mobile) {
		startLiveLocationSharing(state.name, state.mobile);
	}
});

// Example: Call startLiveLocationSharing(name, mobile) when user clicks 'Connect'
// and call startLiveMapUpdates() when the map should show all users.

// --- From input: default to user's current location, allow user to change ---
let userLocation = null;
let fromOverridden = false;
// Use the already-declared fromInput
if (fromInput) {
  fromInput.value = 'Your Current Location';
  fromInput.addEventListener('focus', function() {
    if (!fromOverridden && fromInput.value === 'Your Current Location') {
      fromInput.value = '';
    }
    fromOverridden = true;
  });
}
if (navigator.geolocation) {
  navigator.geolocation.getCurrentPosition(function(pos) {
    userLocation = [pos.coords.latitude, pos.coords.longitude];
    if (!fromOverridden && fromInput) {
      fromInput.value = 'Your Current Location';
    }
  });
}
// Patch route logic to resolve 'Your Current Location' to coordinates
if (routeBtn && fromInput && toInput) {
  routeBtn.addEventListener('click', function() {
    let fromQuery = fromInput.value.trim();
    let toQuery = toInput.value.trim();
    if (fromQuery === 'Your Current Location') {
      if (userLocation) {
        fromQuery = userLocation.join(',');
      } else {
        info.textContent = 'Current location not available.';
        return;
      }
    }
    // ...existing code for route finding...
  });
}
	// Marker for user location
		var marker = null;
		

		// Info box
		var info = document.getElementById('info');

		// Function to update marker and map
		function updatePosition(lat, lng, accuracy) {
			if (marker) {
				marker.setLatLng([lat, lng]);
			} else {
				marker = L.marker([lat, lng], {title: 'Your Location'}).addTo(map);
			}
			if (accuracyCircle) {
				accuracyCircle.setLatLng([lat, lng]);
				accuracyCircle.setRadius(accuracy);
			} else {
				accuracyCircle = L.circle([lat, lng], {radius: accuracy, color: '#136aec', fillColor: '#136aec', fillOpacity: 0.15}).addTo(map);
			}
			map.setView([lat, lng], 16);
			info.textContent = `Lat: ${lat.toFixed(5)}, Lng: ${lng.toFixed(5)}, Accuracy: ${Math.round(accuracy)}m`;
		}
// --- Permanent Kottapattu Bus Stop Marker ---
if (window.map && typeof L !== 'undefined') {
  const busIcon = L.icon({
    iconUrl: 'bus.jpeg',
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32]
  });
  L.marker([10.77534, 78.70338], {
    title: 'Kottapattu Bus Stop',
    icon: busIcon
  }).addTo(window.map)
    .bindPopup('<b>Kottapattu Bus Stop</b><br>Lat: 10.77534<br>Lng: 78.70338');
}

