import { useState, useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, Polyline, Circle } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet-rotatedmarker";
import L from "leaflet";
import { airports } from './airportsData';  // Importa os aeroportos
import { radars } from './radarsData';      // Importa os radares
import { Sidebar, ResizeImage, Table } from './rightSidebar.jsx';  // rightSidebar
import "./App.css";

// eslint-disable-next-line no-unused-vars
import React from 'react';
import { Loader } from './Loader.jsx';
import { getCountryByHex } from './icaoCountry.jsx';

function App() {
  const [airplanes, setAirplanes] = useState([]);
  const [airplanePaths, setAirplanePaths] = useState({});
  const [isLoading, setIsLoading] = useState(true); // Estado para o loader
  const [sidebarWidth, setSidebarWidth] = useState(300); // Estado para largura do sidebar
  const [selectedAirplane, setSelectedAirplane] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false); // Para controlar a visibilidade da sidebar

  const [filterType, setFilterType] = useState("none"); // "none", "speed", or "altitude"
  const [filterValue, setFilterValue] = useState(0);

  const getFilteredAirplanes = () => {
    if (filterType === "none") return airplanes;

    return airplanes.filter(airplane => {
      if (filterType === "speed") {
        return airplane.gs >= filterValue;
      } else if (filterType === "altitude") {
        return airplane.alt_baro >= filterValue;
      }
      return true;
    });
  };

  const ResizeButtonComponent = ({ handleMouseDown }) => {
    return (
      <ResizeImage onMouseDown={handleMouseDown}>
        <img src="/toggle-sidebar-width.png" alt="sidebarToggle" />
      </ResizeImage>
    );
  };

  const handleAirplaneClick = (airplane) => {
    setSelectedAirplane(airplane);
    setSidebarOpen(true);
  };

  const closeSidebar = () => {
    setSidebarOpen(false);
  };

  const openSidebar = (airplane) => {
    setSelectedAirplane(airplane);
    setSidebarOpen(true);
  };

  useEffect(() => {
    const timeout = setTimeout(() => setIsLoading(false), 1000);
    return () => clearTimeout(timeout);
  }, []);

  useEffect(() => {
    fetchAirplanes();
    const interval = setInterval(fetchAirplanes, 2000);
    return () => clearInterval(interval);
  }, []);

  const fetchAirplanes = async () => {
    try {
      const response = await fetch("http://127.0.0.1:5002/api/aircrafts");
      const data = await response.json();
      setAirplanes(data.airplanes);
      updateAirplanePaths(data.airplanes);
    } catch (error) {
      console.error("Erro ao buscar aviões:", error);
    }
  };

  const getColorByAltitude = (altitude) => {
    if (!altitude) return '#808080';
    altitude = Number(altitude);
    if (altitude <= -350) return '#808080';
    if (altitude <= 0) return '#FF4500';
    if (altitude <= 1000) return '#FF8C00';
    if (altitude <= 4000) return '#ADFF2F';
    if (altitude <= 10000) return '#20B2AA';
    if (altitude <= 20000) return '#00BFFF';
    if (altitude <= 30000) return '#0000FF';
    if (altitude > 40000) return '#FF00FF';
    return '#808080';
  };

  const updateAirplanePaths = (newAirplanes) => {
    setAirplanePaths(prevPaths => {
      const updatedPaths = { ...prevPaths };
      newAirplanes.forEach((airplane) => {
        if (airplane.lat && airplane.lon) {
          const hex = airplane.hex;
          if (!updatedPaths[hex]) updatedPaths[hex] = [];
          const newPosition = { position: [airplane.lat, airplane.lon], altitude: airplane.alt_baro };
          const lastPosition = updatedPaths[hex][updatedPaths[hex].length - 1];
          if (!lastPosition || lastPosition.position[0] !== newPosition.position[0] || lastPosition.position[1] !== newPosition.position[1]) {
            updatedPaths[hex].push(newPosition);
          }
          if (updatedPaths[hex].length > 2000) updatedPaths[hex] = updatedPaths[hex].slice(-2000);
        }
      });
      return updatedPaths;
    });
  };

  const airplaneIcon = (altitude, category, track) => {
    const getIconUrl = (cat) => {
      const validCategories = ['A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A7', 'B0', 'B1'];
      return validCategories.includes(cat) ? `/${cat}.png` : '/A3.png';
    };
    return L.divIcon({
      html: `<img src="${getIconUrl(category)}" style="width: 30px; height: 30px; transform: rotate(${track || 0}deg);">`,
      className: 'airplane-icon',
      iconSize: [30, 30],
      iconAnchor: [15, 15],
      popupAnchor: [0, -15]
    });
  };

  const airportIcon = (type) => {
    let iconUrl = "/torre-de-aviao-e-aeroporto.png";
    if (type === "aerodrome") iconUrl = "/aerodromo.png";
    else if (type === "military") iconUrl = "/base.png";
    return L.icon({ iconUrl, iconSize: [40, 40], iconAnchor: [20, 40], popupAnchor: [0, -40] });
  };

  const radarIcon = () => L.icon({ iconUrl: "/radar.png", iconSize: [40, 40], iconAnchor: [20, 40], popupAnchor: [0, -40] });

  const getBaroRateIcon = (baroRate) => {
    if (baroRate > 0) return '▲';
    if (baroRate < 0) return '▼';
    return '';
  };

  const handleMouseDown = (e) => {
    const startX = e.clientX;
    const startWidth = sidebarWidth;
    const handleMouseMove = (m) => {
      const newWidth = startWidth - (m.clientX - startX);
      if (newWidth > 300) setSidebarWidth(newWidth);
    };
    const handleMouseUp = () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };
    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
    e.preventDefault();
  };

  if (isLoading) return <Loader />;

  // Estilo reutilizável para cabeçalhos da Sidebar Esquerda
  const sectionHeaderStyle = {
    backgroundColor: '#f8f9fa',
    color: '#00596b',
    padding: '8px 10px',
    fontSize: '0.9em',
    fontWeight: 'bold',
    borderRadius: '4px',
    marginTop: '15px',
    marginBottom: '10px',
    borderLeft: '4px solid #00596b'
  };

  return (
    <div>
      {/* Filtros de Topo */}
      <div style={{
        position: 'absolute',
        top: '10px',
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 1000,
        backgroundColor: 'white',
        padding: '10px',
        borderRadius: '5px',
        boxShadow: '0 2px 5px rgba(0,0,0,0.2)'
      }}>
        <select value={filterType} onChange={(e) => setFilterType(e.target.value)} style={{ marginRight: '10px', padding: '5px' }}>
          <option value="none">No Filter</option>
          <option value="speed">Speed (knots)</option>
          <option value="altitude">Altitude (feet)</option>
        </select>
        {filterType !== 'none' && (
          <input
            type="number"
            value={filterValue}
            onChange={(e) => setFilterValue(Number(e.target.value))}
            placeholder={filterType === 'speed' ? 'Min Speed' : 'Min Altitude'}
            style={{ padding: '5px' }}
          />
        )}
      </div>

      {/* Left Sidebar - Visual Branco */}
      {sidebarOpen && (
        <div style={{
          position: 'fixed',
          top: '0',
          left: '0',
          width: '300px',
          height: '100%',
          backgroundColor: '#ffffff',
          color: '#333333',
          boxShadow: '2px 0 10px rgba(0, 0, 0, 0.1)',
          zIndex: 2000,
          overflowY: 'auto',
          padding: '20px',
          fontFamily: 'sans-serif'
        }}>
          <img
            src="/close-settings.png"
            alt="Fechar Sidebar"
            onClick={closeSidebar}
            style={{ position: 'absolute', top: '15px', right: '15px', cursor: 'pointer', width: '20px', opacity: '0.5' }}
          />

          {selectedAirplane && (
            <div style={{ textAlign: 'left' }}>
              <h2 style={{ fontSize: '1.4em', color: '#00596b', borderBottom: '2px solid #f0f0f0', paddingBottom: '10px' }}>
                {selectedAirplane.flight || "Sem Callsign"}
              </h2>
              <p><strong>Hex:</strong> {selectedAirplane.hex}</p>
              <p><strong>Altitude:</strong> {selectedAirplane.alt_baro || "N/A"} ft</p>
              <p><strong>Velocidade:</strong> {selectedAirplane.gs || "N/A"} nós</p>

              <h3 style={sectionHeaderStyle}>SPATIAL</h3>
              <p><strong>Groundspeed:</strong> {selectedAirplane.gs || "N/A"} kt</p>
              <p><strong>Baro.altitude:</strong> {selectedAirplane.alt_baro || "N/A"} ft <span>{getBaroRateIcon(selectedAirplane.baro_rate)}</span></p>
              <p><strong>Vert.Rate:</strong> {selectedAirplane.baro_rate || "N/A"} ft/min</p>
              <p><strong>Track:</strong> {selectedAirplane.track || "N/A"}º</p>
              <p><strong>Pos:</strong> {selectedAirplane.lat && selectedAirplane.lon ? `${selectedAirplane.lat.toFixed(2)}º, ${selectedAirplane.lon.toFixed(2)}º` : "N/A"}</p>

              <h3 style={sectionHeaderStyle}>SIGNAL</h3>
              <p><strong>Source:</strong> {selectedAirplane.modec ? "ADS-B" : "N/A"}</p>
              <p><strong>RSSI:</strong> {selectedAirplane.rssi || "N/A"} dBFS</p>
              <p><strong>Messages:</strong> {selectedAirplane.messages || "N/A"}</p>
              <p><strong>Last Seen:</strong> {selectedAirplane.seen || "N/A"} s</p>

              <h3 style={sectionHeaderStyle}>SPEED</h3>
              <p><strong>Ground:</strong> {selectedAirplane.gs || "N/A"} kt</p>
              <p><strong>True:</strong> {selectedAirplane.tas || "N/A"} kt</p>
              <p><strong>Mach:</strong> {selectedAirplane.mach || "N/A"}</p>
            </div>
          )}
        </div>
      )}

      {/* Sidebar Direita */}
      <Sidebar width={sidebarWidth} style={{ zIndex: 1500 }}>
        <ResizeButtonComponent handleMouseDown={handleMouseDown} />
        <h2 style={{ color: '#333' }}>Informações dos Aviões</h2>
        <Table>
          <thead>
            <tr>
              <th></th>
              <th>Callsign</th>
              <th>Alt.</th>
              <th>Spd.</th>
            </tr>
          </thead>
          <tbody>
            {airplanes.map((airplane) => {
              const { flag, country } = getCountryByHex(airplane.hex);
              return (
                <tr key={airplane.hex} onClick={() => openSidebar(airplane)}>
                  <td>{flag && <img src={flag} alt={country} style={{ width: "20px" }} />}</td>
                  <td>{airplane.flight || "N/A"}</td>
                  <td>{airplane.alt_baro || "N/A"}</td>
                  <td>{airplane.gs || "N/A"}</td>
                </tr>
              );
            })}
          </tbody>
        </Table>
      </Sidebar>

      {/* Mapa */}
      <MapContainer center={[40, -5]} zoom={6} style={{ height: "100vh", width: "100vw" }} zoomControl={false}>
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        
        {/* Antena */}
        <Marker position={[41.171060, -8.616363]} icon={L.icon({ iconUrl: "/signal-tower.png", iconSize: [40, 40], iconAnchor: [20, 40] })}>
          <Popup><strong>Antena Principal</strong></Popup>
        </Marker>

        {/* Círculos de Alcance */}
        {[100, 150, 200].map(dist => (
          <Circle key={dist} center={[41.171060, -8.616363]} radius={dist * 1852} color="black" weight={1} opacity={0.2} fillColor="transparent" />
        ))}

        {/* Radares e Aeroportos */}
        {radars.map(r => <Marker key={r.name} position={[r.lat, r.lon]} icon={radarIcon()}><Popup>{r.name}</Popup></Marker>)}
        {airports.map(a => <Marker key={a.name} position={[a.lat, a.lon]} icon={airportIcon(a.type)}><Popup>{a.name}</Popup></Marker>)}

        {/* Aviões */}
        {getFilteredAirplanes().map((airplane) => (
          airplane.lat && airplane.lon && (
            <Marker
              key={airplane.hex}
              position={[airplane.lat, airplane.lon]}
              icon={airplaneIcon(airplane.alt_baro, airplane.category, airplane.track)}
              eventHandlers={{ click: () => handleAirplaneClick(airplane) }}
            >
              <Popup><strong>Voo:</strong> {airplane.flight || "N/A"}</Popup>
            </Marker>
          )
        ))}

        {/* Rotas */}
        {Object.entries(airplanePaths).map(([hex, path]) => (
          path.length > 1 && path.slice(1).map((point, i) => (
            <Polyline
              key={`${hex}-${i}`}
              positions={[path[i].position, point.position]}
              color={getColorByAltitude(point.altitude)}
              weight={selectedAirplane?.hex === hex ? 3 : 2}
              opacity={0.7}
            />
          ))
        ))}
      </MapContainer>

      {/* Rodapé Altitude */}
      <div style={{ position: 'fixed', bottom: '20px', left: '50%', transform: 'translateX(-50%)', zIndex: 1200 }}>
        <img src="/Altitude.svg" alt="Altitude" style={{ width: '800px', height: 'auto', pointerEvents: 'none' }} />
      </div>
    </div>
  );
}

export default App;