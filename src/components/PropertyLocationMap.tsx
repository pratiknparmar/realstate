'use client'

import { useEffect, useState } from "react"
import GoogleMapReact from 'google-map-react';

type Props = {
    location: string
}

type MarkerProps = {
    lat: number;
    lng: number;
};

const Marker = ({ lat, lng }: MarkerProps) => {
    return <div style={{ color: 'red', fontSize: '2rem' }}>📍</div>;
}

export const PropertyLocationMap = ({ location }:Props) => {

      const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);

      useEffect(() => {
    const fetchCoordinates = async () => {
      const res = await fetch(
        `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(
          location
        )}&key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}`
      );
      const data = await res.json();
      if (data.status === 'OK') {
        const { lat, lng } = data.results[0].geometry.location;
        setCoords({ lat, lng });
      } else {
        console.error('Geocoding failed:', data.status);
      }
    };

    fetchCoordinates();
  }, [location]);

  if (!coords) return <div>Loading map...</div>;

  return (
    <div style={{ height: '100%', width: '100%' }}>
      <GoogleMapReact
        bootstrapURLKeys={{ key: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY! }}
        defaultCenter={coords}
        defaultZoom={12}
        center={coords}
      >
        <Marker lat={coords.lat} lng={coords.lng} />
      </GoogleMapReact>
    </div>
  );

}
