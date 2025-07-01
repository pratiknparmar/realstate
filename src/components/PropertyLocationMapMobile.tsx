'use client';

import GoogleMapReact from 'google-map-react';
import PropertyCardCarouselMap from './PropertyCardMap';
import { useRef, useState } from 'react';
import Image from 'next/image';

type PropertyType = {
  images: string[];
  location: string;
  monthlyPrice: number;
  startDate: string;
  _id: string;
};

type MarkerProps = {
  property: PropertyType;
  show: boolean;
  onClick: () => void;
  setClose: React.Dispatch<React.SetStateAction<boolean>>;
};

const Marker = ({ property, show, onClick, setClose }: MarkerProps) => {
  return (
    <div
      onClick={onClick}
      style={{ cursor: 'pointer', fontSize: '2rem', position: 'relative' }}
    >
      {show && (
        <div className="absolute left-24 z-10 w-[20rem] h-auto">
          <PropertyCardCarouselMap
            propertyId={property._id}
            key={property._id}
            images={property.images}
            address={property.location}
            price={property.monthlyPrice}
            date={new Date(property.startDate)}
            onClick={() => { }}
            setClose={setClose}
          />
        </div>
      )}
      <div className={`h-9 min-w-fit ${show?'bg-[#1F1F21]':'bg-[#0A84FF]'} text-sm text-white flex items-center justify-center rounded-md px-4 whitespace-nowrap`}>
        $ {property.monthlyPrice}
      </div>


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
  const [close, setClose] = useState(false);
  const mapRef = useRef<google.maps.Map | null>(null); // Google Map instance

  const center =
    propertiesWithCoords.length > 0
      ? { lat: propertiesWithCoords[0].lat, lng: propertiesWithCoords[0].lng }
      : { lat: 0, lng: 0 };

  const handleMapLoad = ({ map }: { map: google.maps.Map }) => {
    mapRef.current = map;
  };

  const centerToCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const userLocation = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };

        if (mapRef.current) {
          mapRef.current.setCenter(userLocation);
          mapRef.current.setZoom(14); // optional
        }
      },
      () => {
        alert('Unable to retrieve your location');
      }
    );
  };

  return (
    <div className="relative w-full h-full">
      <GoogleMapReact
        bootstrapURLKeys={{
          key: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY!,
        }}
        defaultCenter={center}
        defaultZoom={4}
        options={{
          fullscreenControl: true,
          zoomControl: true,
        }}
        onGoogleApiLoaded={handleMapLoad}
        yesIWantToUseGoogleMapApiInternals
      >
        {propertiesWithCoords.map(({ property, lat, lng }) => (
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          <div key={property._id} {...({ lat, lng } as any)}>
            <Marker
              property={property}
              show={activeId === property._id && !close}
              onClick={() => {
                setActiveId((prev) => (prev === property._id ? null : property._id));
                setClose(false);
              }}
              setClose={setClose}
            />
          </div>
        ))}
      </GoogleMapReact>

      {/*Button to center map to current location */}
      <div className="absolute top-[15rem] right-4 z-30">
        <button
          onClick={centerToCurrentLocation}
          className="bg-black w-8 h-8 rounded-full shadow hover:bg-gray-100 flex items-center justify-center"
        >
          <Image
            src="/icons/compass.svg"
            alt="compass icon"
            width={12}
            height={12}
          />
        </button>
      </div>

    </div>
  );
};
