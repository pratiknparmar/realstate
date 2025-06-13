'use client'

import { useEffect, useState } from "react"
import GoogleMapReact from 'google-map-react';
import PropertyCardCarousel from "./PropertyCard";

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

type MarkerProps = {
  lat: number;
  lng: number;
  onClick: () => void;
  property: PropertyType;
  showCarousel: boolean;
};

const Marker = ({ onClick, property, showCarousel }: MarkerProps) => {
  const { images, address, price, date, propertyId } = property;
  return (
    <div
      onClick={onClick}
      style={{ cursor: 'pointer', fontSize: '2rem',position: 'relative' }}
    >
      {showCarousel && (
        <div className=" w-[20rem] h-auto -bottom-2  absolute left-10 z-10">
          <PropertyCardCarousel
            propertyId={propertyId}
            key={propertyId}
            images={images && images.length > 0
              ? images
              : ["https://i.pinimg.com/736x/c8/42/c8/c842c87b22e9b538c8b6fe5024029f46.jpg"]}
            address={address || "No address provided"}
            price={price || 0}
            date={date ? new Date(date) : new Date()}
            onClick={() => {}}
          />
        </div>
      )}
      📍
    </div>
  );
};

export const PropertyLocationMap = ({ property }: Props) => {
  const {
    images,
    address,
    price,
    date,
    propertyId,
    initialIsWishlisted,
  } = property;

  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [showCarousel, setShowCarousel] = useState(false);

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
    <div className=" w-full h-[300px] md:h-full md:w-full">
      <GoogleMapReact
        bootstrapURLKeys={{ key: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY! }}
        defaultCenter={coords}
        defaultZoom={12}
        center={coords}
      >
        {/* Marker */}
        <Marker
          lat={coords.lat}
          lng={coords.lng}
          onClick={() => setShowCarousel(!showCarousel)}
          property={property}
          showCarousel={showCarousel}
        />
      </GoogleMapReact>
    </div>
  );
};
