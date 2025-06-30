'use client';

import GoogleMapReact from 'google-map-react';
import PropertyCardCarousel from './PropertyCard'; // Adjust import path as needed
import { useState } from 'react';
import Image from 'next/image';

type PropertyType = {
  images: string[];
  location: string;
  price: number;
  startDate: string;
  _id: string;
};

type MarkerProps = {
  property: PropertyType;
  show: boolean;
  onClick: () => void;
};

const Marker = ({ property, show, onClick }: MarkerProps) => {
  return (
    <div onClick={onClick} style={{ cursor: 'pointer', fontSize: '2rem', position: 'relative' }}>
      {show && (
        <div className="absolute left-10 -bottom-2 z-10 w-[20rem] h-auto">
          <PropertyCardCarousel
            propertyId={property._id}
            key={property._id}
            images={property.images}
            address={property.location}
            price={property.price}
            date={new Date(property.startDate)}
            onClick={() => {}}
          />
        </div>
      )}
      <Image
        src="/icons/locationMarker.svg" // Make sure this icon exists in public/icons
        alt="property location"
        height={30}
        width={30}
      />
    </div>
  );
};

type Props = {
  propertiesWithCoords: {
    property: PropertyType;
    lat: number;
    lng: number;
  }[];
};

export const PropertyLocationMapMobile = ({ propertiesWithCoords }: Props) => {
  const [activeId, setActiveId] = useState<string | null>(null);

  const center =
    propertiesWithCoords.length > 0
      ? { lat: propertiesWithCoords[0].lat, lng: propertiesWithCoords[0].lng }
      : { lat: 0, lng: 0 };

  return (
    <div className="w-full h-full">
      <GoogleMapReact
        bootstrapURLKeys={{ key: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY! }}
        defaultCenter={center}
        defaultZoom={4}
        options={{
          fullscreenControl: true,
          zoomControl: true,
        }}
      >
        {propertiesWithCoords.map(({ property, lat, lng }) => (
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
          <div key={property._id} {...{ lat, lng } as any}>
            <Marker
              property={property}
              show={activeId === property._id}
              onClick={() =>
                setActiveId((prev) => (prev === property._id ? null : property._id))
              }
            />
          </div>
        ))}
      </GoogleMapReact>
    </div>
  );
};
