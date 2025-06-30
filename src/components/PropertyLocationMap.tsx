'use client'

import { useEffect, useState } from "react"
import GoogleMapReact from 'google-map-react';
import Image from "next/image";

type PropertyType = {
  images: string[];
  address: string;
  price: number;
  date: Date;
  propertyId: string;
  initialIsWishlisted?: boolean;
};

type Props = {
  property: PropertyType;
};

const Marker = () => {
  return (
    <div
      style={{ cursor: 'pointer', fontSize: '2rem', position: 'relative' }}
    >
      <Image
        src="/icons/locationMarker.svg"
        alt="property location"
        height={30}
        width={30}
      />
    </div>
  );
};

export const PropertyLocationMap = ({ property }: Props) => {
  const { address } = property;

  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);

  useEffect(() => {
    const fetchCoordinates = async () => {
      const res = await fetch(
        `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(
          address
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
  }, [address]);

  if (!coords) return <div>Loading map...</div>;

  return (
    <div className="w-full h-[300px] md:h-full md:w-full">
      <GoogleMapReact
        bootstrapURLKeys={{ key: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY! }}
        defaultCenter={coords}
        defaultZoom={12}
        center={coords}
      >
        {/* ✅ THIS div needs lat/lng to be placed directly on it */}
        {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
        <div {...{ lat: coords.lat, lng: coords.lng } as any}>
          <Marker />
        </div>
      </GoogleMapReact>
    </div>
  );
};
