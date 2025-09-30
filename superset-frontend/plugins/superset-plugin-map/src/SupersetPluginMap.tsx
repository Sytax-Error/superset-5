import React, { useEffect, useRef, useState } from 'react';
import { styled } from '@superset-ui/core';
import L from 'leaflet';
import { MapContainer, TileLayer, Marker, Popup, GeoJSON } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

import { SupersetPluginMapProps, SupersetPluginMapStylesProps } from './types';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';
import indiaGeoJson from './india.json'; // Put your India GeoJSON here

const Styles = styled.div<SupersetPluginMapStylesProps>`
  background-color: ${({ theme }) => theme.colors.secondary.light2};
  padding: ${({ theme }) => theme.gridUnit * 4}px;
  border-radius: ${({ theme }) => theme.gridUnit * 2}px;
  height: ${({ height }) => height}px;
  width: ${({ width }) => width}px;
`;

export default function SupersetPluginMap(props: SupersetPluginMapProps) {
  const { height, width } = props;
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<L.Map | null>(null);
  const position = [51.505, -0.09];
  const coordinates = [28.6139, 77.209];

  const [mapType, setMapType] = useState('osm');

  // Different map providers
  const mapLayers = {
    osm: {
      url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
      attribution: '&copy; OpenStreetMap contributors',
    },
    cartoLight: {
      url: 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png',
      attribution: "&copy; <a href='https://carto.com/'>CARTO</a>",
    },
    stamenTerrain: {
      url: 'https://stamen-tiles.a.ssl.fastly.net/terrain/{z}/{x}/{y}.jpg',
      attribution: 'Map tiles by Stamen Design',
    },
    esriSatellite: {
      url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      attribution: 'Tiles © Esri',
    },
  };

  // Fix default icon issue
  delete L.Icon.Default.prototype._getIconUrl;

  L.Icon.Default.mergeOptions({
    iconRetinaUrl: markerIcon2x,
    iconUrl: markerIcon,
    shadowUrl: markerShadow,
  });

  useEffect(() => {
    console.log('map value: ', mapType);
  }, [mapType]);

  // // India bounding box (approx)
  // const indiaBounds = [
  //   [6.5546079, 68.1113787], // Southwest corner (Kanyakumari)
  //   [35.6745457, 97.395561], // Northeast corner (Arunachal Pradesh)
  // ];

  const indiaBounds = [
    [6.75, 68.11], // SouthWest
    [35.5, 97.4], // NorthEast
  ];

  // Sample markers for major cities
  const cities = [
    { name: 'New Delhi', position: [28.6139, 77.209] },
    { name: 'Mumbai', position: [19.076, 72.8777] },
    { name: 'Bengaluru', position: [12.9716, 77.5946] },
    { name: 'Kolkata', position: [22.5726, 88.3639] },
  ];

  return (
    <MapContainer
      center={[22, 80]} // center of India
      zoom={5}
      minZoom={5}
      maxBounds={indiaBounds}
      maxBoundsViscosity={1.0} // prevent panning outside
      style={{ height: '100vh', width: '100%' }}
    >
      {/* Better looking OSM tiles (HOT theme) */}
      <TileLayer
        url="https://{s}.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png"
        attribution="&copy; <a href='https://www.openstreetmap.org/copyright'>OpenStreetMap</a> contributors"
      />

      {/* Example markers */}
      {cities.map((city, i) => (
        <Marker key={i} position={city.position}>
          <Popup>{city.name}</Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
