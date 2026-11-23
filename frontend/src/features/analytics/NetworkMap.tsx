import { useEffect, useMemo, useState } from 'react';
import { Layers2, Maximize2, Minimize2, Search, Target } from 'lucide-react';
import { LayersControl, MapContainer, Marker, Popup, ScaleControl, TileLayer, ZoomControl, useMap } from 'react-leaflet';
import L from 'leaflet';
import { useNavigate } from 'react-router-dom';
import type { Row } from '../../data/types';

type Props = { full: boolean; onToggleFull: () => void; stations?: Row[]; chargers?: Row[] };
type Mode = 'Chargers' | 'Stations';
const streetTiles = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}';

function MapCredits() {
  const [expanded, setExpanded] = useState(false);
  return <div className={`map-credit-control ${expanded ? 'expanded' : ''}`} onClick={event => event.stopPropagation()}>
    {expanded && <div className="map-credit-details">
      <strong>Map data sources</strong>
      <span>Esri, HERE, Garmin, USGS, Intermap, INCREMENT P, NRCan, Esri Japan, METI, Esri China (Hong Kong), Esri Korea, Esri (Thailand), NGCC, and the GIS User Community.</span>
      <span>Map data © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap contributors</a>.</span>
    </div>}
    <div className="map-credit-summary">
      <a href="https://www.esri.com" target="_blank" rel="noreferrer">© Esri</a><span>·</span>
      <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap</a><span>·</span>
      <button type="button" aria-expanded={expanded} onClick={() => setExpanded(value => !value)}>{expanded ? 'Hide credits' : 'Map credits'}</button>
    </div>
  </div>;
}

function FitRegion({ request }: { request: number }) {
  const map = useMap();
  useEffect(() => {
    if (request > 0) map.fitBounds([[22.25, 71.9], [24.45, 74.45]], { padding: [28, 28], maxZoom: 8 });
  }, [request, map]);
  return null;
}

function pinIcon(kind: 'station' | 'online' | 'offline') {
  return L.divIcon({
    className: 'network-pin-shell',
    html: `<span class="network-pin ${kind}"><i></i></span>`,
    iconSize: [26, 34],
    iconAnchor: [13, 30],
    popupAnchor: [0, -28],
  });
}

function coordinates(row: Row): [number, number] | null {
  const lat = Number(row.lat ?? row.latitude);
  const lng = Number(row.lng ?? row.longitude);
  return Number.isFinite(lat) && Number.isFinite(lng) && (lat !== 0 || lng !== 0) ? [lat, lng] : null;
}

export default function NetworkMap({ full, onToggleFull, stations = [], chargers = [] }: Props) {
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>('Chargers');
  const [search, setSearch] = useState('');
  const [fitRequest, setFitRequest] = useState(0);
  const stationPins = useMemo(() => stations.flatMap(row => {
    const position = coordinates(row);
    const id = String(row.id ?? '');
    return position && id ? [{ id, name: String(row.name ?? 'Station'), position, location: String(row.location ?? row.city ?? ''), status: String(row.status ?? 'Pending setup') }] : [];
  }), [stations]);
  const chargerPins = useMemo(() => chargers.flatMap(row => {
    const id = String(row.charger_id ?? row.id ?? '');
    const stationRef = String(row.station_id ?? row.station ?? '');
    const linkedStation = stations.find(station => String(station.id ?? '') === stationRef || String(station.name ?? '') === stationRef);
    const position = coordinates(row) ?? (linkedStation ? coordinates(linkedStation) : null);
    return position && id ? [{ id, name: id, position, location: String(linkedStation?.location ?? linkedStation?.city ?? ''), station: String(linkedStation?.name ?? stationRef), status: String(row.status ?? 'Offline'), power: String(row.power ?? `${row.power_kw ?? 0} kW`) }] : [];
  }), [chargers, stations]);
  const filteredStations = stationPins.filter(pin => `${pin.name} ${pin.location}`.toLowerCase().includes(search.trim().toLowerCase()));
  const filteredChargers = chargerPins.filter(pin => `${pin.name} ${pin.station} ${pin.location}`.toLowerCase().includes(search.trim().toLowerCase()));

  return <div className={`network-map ${full ? 'network-map-full' : ''}`}>
    <div className="network-map-toolbar">
      <label className="network-map-search"><Search size={14} /><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Find a city, station, or charger…" aria-label="Find a city, station, or charger" /><kbd>/</kbd></label>
      <div className="segmented map-mode-toggle" role="group" aria-label="Map data layer"><button className={mode === 'Chargers' ? 'active' : ''} onClick={() => setMode('Chargers')}>Chargers</button><button className={mode === 'Stations' ? 'active' : ''} onClick={() => setMode('Stations')}>Stations</button></div>
      <button className="icon-button map-tool" title="Fit Gujarat network" aria-label="Fit Gujarat network" onClick={() => setFitRequest(value => value + 1)}><Target size={15} /></button>
      <button className="icon-button map-tool" title="Toggle map size" aria-label="Toggle map size" onClick={onToggleFull}>{full ? <Minimize2 size={15} /> : <Maximize2 size={15} />}</button>
    </div>
    <MapContainer center={[23.06, 72.82]} zoom={7.2} minZoom={5} maxZoom={18} scrollWheelZoom zoomControl={false} attributionControl={false} className="leaflet-network-map">
      <LayersControl position="topright">
        <LayersControl.BaseLayer checked name="Dark operations map"><TileLayer className="network-map-dark-tiles" url={streetTiles} /></LayersControl.BaseLayer>
        <LayersControl.BaseLayer name="Esri street map"><TileLayer url={streetTiles} /></LayersControl.BaseLayer>
      </LayersControl>
      <ZoomControl position="bottomright" />
      <ScaleControl position="topleft" imperial={false} />
      <FitRegion request={fitRequest} />
      <MapCredits />
      {mode === 'Stations' ? filteredStations.map(pin => <Marker key={pin.id} position={pin.position} icon={pinIcon('station')}>
        <Popup><div className="map-popup"><small>STATION · {pin.status.toUpperCase()}</small><b>{pin.name}</b><span>{pin.location || 'Location coordinates saved'}</span><button onClick={() => navigate(`/stations/${pin.id}`)}>Open station details</button></div></Popup>
      </Marker>) : filteredChargers.map(pin => <Marker key={pin.id} position={pin.position} icon={pinIcon(pin.status.toLowerCase() === 'online' ? 'online' : 'offline')}>
        <Popup><div className="map-popup"><small>CHARGER · {pin.status.toUpperCase()}</small><b>{pin.name}</b><span>{pin.station} · {pin.power}</span><button onClick={() => navigate(`/chargers/${pin.id}`)}>Open charger details</button></div></Popup>
      </Marker>)}
    </MapContainer>
    {(search.trim() && (mode === 'Stations' ? filteredStations.length : filteredChargers.length) === 0) || (!search.trim() && (mode === 'Stations' ? stationPins.length : chargerPins.length) === 0) ? <div className="network-map-empty">{search.trim() ? 'No locations match your search.' : (mode === 'Stations' ? stations.length > 0 : chargers.length > 0) ? `No ${mode.toLowerCase()} records have map coordinates yet.` : `No ${mode.toLowerCase()} records yet. Add network records to populate the map.`}</div> : null}
    <div className="network-map-legend"><span><i className="map-legend-station" /> Stations</span><span><i className="map-legend-online" /> Online chargers</span><span><i className="map-legend-offline" /> Offline chargers</span><span className="map-interaction-hint"><Layers2 size={12} /> Drag · scroll to zoom · use layers to switch map style</span></div>
  </div>;
}
