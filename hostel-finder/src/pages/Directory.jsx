import { useState } from 'react'
import { Link } from 'react-router-dom'

// Centre points of Hyderabad areas (approximate).
const places = [
  { name: 'Madhapur', lat: 17.4483, lng: 78.3915 },
  { name: 'Hitech City', lat: 17.4435, lng: 78.3772 },
  { name: 'Gachibowli', lat: 17.4401, lng: 78.3489 },
  { name: 'Kondapur', lat: 17.469, lng: 78.357 },
  { name: 'Financial District', lat: 17.418, lng: 78.341 },
  { name: 'Narsingi', lat: 17.389, lng: 78.36 },
  { name: 'Aziznagar', lat: 17.34, lng: 78.33 },
  { name: 'Kukatpally / KPHB', lat: 17.4947, lng: 78.3996 },
  { name: 'Miyapur', lat: 17.4968, lng: 78.3614 },
  { name: 'Nizampet', lat: 17.516, lng: 78.383 },
  { name: 'Ameerpet', lat: 17.4375, lng: 78.4483 },
  { name: 'SR Nagar', lat: 17.444, lng: 78.44 },
  { name: 'Begumpet', lat: 17.444, lng: 78.467 },
  { name: 'Banjara Hills', lat: 17.4156, lng: 78.4347 },
  { name: 'Jubilee Hills', lat: 17.4326, lng: 78.4071 },
  { name: 'Mehdipatnam', lat: 17.395, lng: 78.435 },
  { name: 'Secunderabad', lat: 17.4399, lng: 78.4983 },
  { name: 'Himayatnagar', lat: 17.401, lng: 78.479 },
  { name: 'Dilsukhnagar', lat: 17.3688, lng: 78.5247 },
  { name: 'LB Nagar', lat: 17.3457, lng: 78.5522 },
  { name: 'Uppal', lat: 17.4058, lng: 78.5591 },
]

// To add a hostel later, copy one line and change the name and place.
// The place must be exactly one of the names in the list above.
const directory = [
  { name: 'Sreshta Reddy Women PG', place: 'Kukatpally / KPHB' },
  { name: 'Sri Venkata Durga Swamy Ladies Hostel', place: 'Kukatpally / KPHB' },
  { name: 'SV Prime Ladies PG', place: 'Kukatpally / KPHB' },
  { name: 'Kakatiya PG Accommodation for Women', place: 'Kukatpally / KPHB' },
  { name: "Nikki's PG Accommodation for Women", place: 'Kukatpally / KPHB' },
  { name: "Siri Deluxe Women's Hostel", place: 'Kukatpally / KPHB' },
  { name: 'Sai Ram PG Ladies Accommodation', place: 'Kukatpally / KPHB' },
  { name: 'Sri Sai Vigneshwara Luxury PG for Women', place: 'Kukatpally / KPHB' },
  { name: "Dhanalakshmi Women's PG", place: 'Kukatpally / KPHB' },
  { name: 'SRK PG For Ladies', place: 'Gachibowli' },
  { name: 'Kassel House (Stanza Living)', place: 'Gachibowli' },
  { name: 'Signature Premier Luxury PG For Women', place: 'Madhapur' },
  { name: 'Womens Hostel in Madhapur NewPoshPlace', place: 'Madhapur' },
  { name: 'BGR Anupama Executive Ladies Hostels', place: 'Ameerpet' },
  { name: "Venkata's Ashritha PG For Women", place: 'Financial District' },
  { name: 'Launceston House (Stanza Living)', place: 'Aziznagar' },
]

function km(aLat, aLng, bLat, bLng) {
  const toRad = (d) => (d * Math.PI) / 180
  const dLat = toRad(bLat - aLat)
  const dLng = toRad(bLng - aLng)
  const x =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(aLat)) * Math.cos(toRad(bLat)) * Math.sin(dLng / 2) ** 2
  return 2 * 6371 * Math.asin(Math.sqrt(x))
}

function Directory() {
  const [placeName, setPlaceName] = useState('Madhapur')
  const [myLoc, setMyLoc] = useState(null)
  const [radius, setRadius] = useState(0)
  const [search, setSearch] = useState('')
  const [geoMsg, setGeoMsg] = useState('')

  const centre = places.find((p) => p.name === placeName)
  const origin = myLoc
    ? { name: 'your location', lat: myLoc.lat, lng: myLoc.lng }
    : centre

  const useMyLocation = () => {
    setGeoMsg('')
    if (!navigator.geolocation) {
      setGeoMsg('Your browser cannot share your location.')
      return
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => setMyLoc({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => setGeoMsg('Could not get your location. Please allow location access.')
    )
  }

  const chooseWhere = (value) => {
    setPlaceName(value)
    setMyLoc(null)
    setGeoMsg('')
  }

  const shown = directory
    .map((d) => {
      const p = places.find((x) => x.name === d.place)
      return { ...d, dist: km(origin.lat, origin.lng, p.lat, p.lng) }
    })
    .filter((d) => (radius === 0 ? true : d.dist <= radius))
    .filter((d) => (search ? d.name.toLowerCase().includes(search.toLowerCase()) : true))
    .sort((a, b) => a.dist - b.dist)

  const mapQuery = myLoc ? "women's hostel" : "women's hostel near " + origin.name + ' Hyderabad'
  const embedSrc = myLoc
    ? 'https://maps.google.com/maps?q=' + encodeURIComponent(mapQuery) +
      '&ll=' + myLoc.lat + ',' + myLoc.lng + '&z=14&output=embed'
    : 'https://maps.google.com/maps?q=' + encodeURIComponent(mapQuery) + '&z=14&output=embed'
  const openLink = myLoc
    ? 'https://www.google.com/maps/search/' + encodeURIComponent(mapQuery) +
      '/@' + myLoc.lat + ',' + myLoc.lng + ',14z'
    : 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(mapQuery)

  const hostelLink = (d) =>
    'https://www.google.com/maps/search/?api=1&query=' +
    encodeURIComponent(d.name + ' ' + d.place + ' Hyderabad')

  const distText = (d) => (d.dist < 1 ? 'In the same area' : 'About ' + d.dist.toFixed(1) + ' km away')

  return (
    <div className="search-page">
      <div className="search-header">
        <h1>Hostels near you</h1>
        <p className="muted">Choose where you want to stay in Hyderabad and see women's hostels nearby.</p>
      </div>

      <div className="near-bar">
        <div className="near-field">
          <label>Where do you want to stay?</label>
          <select value={myLoc ? '' : placeName} onChange={(e) => chooseWhere(e.target.value)}>
            {myLoc && <option value="">📍 Your location</option>}
            {places.map((p) => (
              <option key={p.name} value={p.name}>{p.name}</option>
            ))}
          </select>
        </div>

        <div className="near-field">
          <label>Distance</label>
          <select value={radius} onChange={(e) => setRadius(Number(e.target.value))}>
            <option value={0}>Any distance</option>
            <option value={3}>Within 3 km</option>
            <option value={5}>Within 5 km</option>
            <option value={10}>Within 10 km</option>
          </select>
        </div>

        <div className="near-field near-grow">
          <label>Search by name</label>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Hostel name..."
          />
        </div>

        <button type="button" className="card-btn near-loc" onClick={useMyLocation}>
          📍 Use my location
        </button>
      </div>

      {geoMsg && <p className="auth-error">{geoMsg}</p>}

      <div className="dir-warning">
        <strong>Before you book:</strong> call the hostel and visit it. Ask for the rent, CCTV and
        security guard details, curfew time and their police registration. Hostels with confirmed
        details are on the <Link to="/hostels">Find Hostels</Link> page.
      </div>

      <div className="near-layout">
        <div>
          <p className="muted small">
            {shown.length} listed hostel(s) near {origin.name}. Distances are approximate, from
            area to area.
          </p>

          <div className="dir-grid">
            {shown.map((d) => (
              <div key={d.name} className="dir-card">
                <div className="dir-top">
                  <span className="dir-tag">Not verified yet</span>
                  <span className="dist-tag">{distText(d)}</span>
                </div>
                <h4>{d.name}</h4>
                <p className="muted small">📍 {d.place}, Hyderabad</p>
                <a className="card-btn dir-btn" href={hostelLink(d)} target="_blank" rel="noreferrer">
                  Find on Google Maps
                </a>
              </div>
            ))}
          </div>

          {shown.length === 0 && (
            <div className="empty">
              <p>No listed hostel in this distance. Try a bigger distance, or look at the map.</p>
            </div>
          )}
        </div>

        <div className="near-map">
          <iframe
            key={embedSrc}
            title="Women's hostels on the map"
            src={embedSrc}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          ></iframe>
          <a className="link-btn" href={openLink} target="_blank" rel="noreferrer">
            Open this map in Google Maps ↗
          </a>
        </div>
      </div>
    </div>
  )
}

export default Directory