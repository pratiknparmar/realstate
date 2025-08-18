// src/components/PropertyLocationMapMobile.tsx
"use client";

import GoogleMapReact from 'google-map-react';
import PropertyCardCarouselMap from './PropertyCardMap';
import { useRouter, useSearchParams } from 'next/navigation';
import { useRef, useState, useEffect } from 'react';
import Image from 'next/image';
import { useDrawer } from '@/context/DrawerContext';
import api from '@/lib/axios';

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
};

type Props = {
  propertiesWithCoords: {
    property: PropertyType;
    lat: number;
    lng: number;
  }[];
};

const airbnbMapStyle = [
  {
    featureType: "poi",
    elementType: "labels.text",
    stylers: [{ visibility: "on" }],
  },
  {
    featureType: "poi.park",
    elementType: "geometry",
    stylers: [{ color: "#c5e1a5" }],
  },
  {
    featureType: "administrative.locality",
    elementType: "labels.text.fill",
    stylers: [{ color: "#333333" }],
  },
  {
    featureType: "road",
    elementType: "geometry",
    stylers: [{ color: "#f5f5f5" }],
  },
  {
    featureType: "water",
    elementType: "geometry",
    stylers: [{ color: "#b3e5fc" }],
  },
];



export const PropertyLocationMapMobile = ({ propertiesWithCoords }: Props) => {
  const [activeId, setActiveId] = useState<string | null>(null);
  const mapRef = useRef<google.maps.Map | null>(null);
  const [wishlistedId, setWishlistedId] = useState<string[]>([]);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [, setCheckingAuth] = useState<boolean>(true);
  const searchParams = useSearchParams();
  const urlPropertyId = searchParams.get("propertyId");
  const { dragDownAndClose, setDragDownAndClose, close, setClose } = useDrawer();
  const router = useRouter()

  useEffect(() => {
    console.log("close updated:", close);
  }, [close]);

  useEffect(() => {
    console.log("dragDownAndClose updated:", dragDownAndClose);
  }, [dragDownAndClose]);

  useEffect(() => {
    console.log("activeId updated:", activeId);
  }, [activeId]);

  useEffect(() => {
    // ✅ no propertyId in URL → do nothing
    if (!urlPropertyId || propertiesWithCoords.length === 0 || !mapRef.current) return;

    const match = propertiesWithCoords.find(
      (p) => p.property._id === urlPropertyId
    );

    if (match) {
      // Open the card for this property
      setActiveId(match.property._id);
      setClose(false);
      setDragDownAndClose(false);

      // Pan and zoom with offset so card doesn’t overlap
      mapRef.current.setZoom(14);
      google.maps.event.addListenerOnce(mapRef.current, "idle", () => {
        panWithOffset(mapRef.current!, { lat: match.lat, lng: match.lng }, -250, -110);
      });
    }
  }, [urlPropertyId, propertiesWithCoords]);

  // useEffect(() => {
  //   setClose(false)
  // }, [activeId, setClose])


  const center = propertiesWithCoords.length > 0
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
          mapRef.current.setZoom(14);
        }
      },
      () => {
        alert('Unable to retrieve your location');
      }
    );
  };

  const panWithOffset = (
    map: google.maps.Map,
    latLng: google.maps.LatLngLiteral,
    offsetX: number,
    offsetY: number
  ) => {
    const scale = Math.pow(2, map.getZoom() ?? 10);
    const proj = map.getProjection();
    const bounds = map.getBounds();
    if (!proj || !bounds) return;

    const worldCoordCenter = proj.fromLatLngToPoint(new google.maps.LatLng(latLng))!;
    const pixelOffset = new google.maps.Point(offsetX / scale, offsetY / scale);

    const worldCoordNewCenter = new google.maps.Point(
      worldCoordCenter.x - pixelOffset.x,
      worldCoordCenter.y - pixelOffset.y
    );

    const newCenter = proj.fromPointToLatLng(worldCoordNewCenter);
    if (newCenter) {
      map.panTo(newCenter);
    }
  };

  useEffect(() => {
    const checkAuth = async () => {
      try {
        // First check if token exists in localStorage
        const token = localStorage.getItem('token');

        if (!token) {
          setIsAuthenticated(false);
          setCheckingAuth(false);
          return;
        }

        // Validate token with a lightweight API call
        const response = await api.get('/api/auth/get-details');

        if (response.data.success) {
          setIsAuthenticated(true);
        } else {
          // Invalid token
          localStorage.removeItem('token'); // Clear invalid token
          setIsAuthenticated(false);
        }
      } catch (error) {
        console.error("Authentication error:", error);
        setIsAuthenticated(false);
      } finally {
        setCheckingAuth(false);
      }
    };

    checkAuth();
  }, []);

  useEffect(() => {
    if (!isAuthenticated) return;

    const fetchWishlist = async () => {
      try {
        const response = await api.get(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/wishlist`);

        if (response.data.success) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const ids = response.data.wishlist.map((item: any) => item._id);
          setWishlistedId(ids);
        } else {
          console.error("Failed to load wishlist");
        }
      } catch (err) {
        console.error("Error fetching wishlist:", err);
      }
    };

    fetchWishlist();
  }, [isAuthenticated]);

  const Marker = ({ property, show, onClick }: MarkerProps) => {

    console.log(close, activeId)

    return (
      <div style={{ cursor: 'pointer', fontSize: '2rem', position: 'relative' }}>

        {activeId === property._id && close === false && (
          <div className="absolute left-24 z-40 w-[20rem] h-auto">
            <PropertyCardCarouselMap
              propertyId={activeId}
              images={property.images}
              address={property.location}
              price={property.monthlyPrice}
              initialIsWishlisted={wishlistedId.includes(activeId)}
              date={new Date(property.startDate)}
              onClick={() => {
                setClose(true)
                router.push(`/show-listing/${property._id}`);
              }}
            />
          </div>
        )}
        <div
          className={`h-9 min-w-fit ${show ? 'bg-[#1F1F21]' : 'bg-[#0A84FF]'} text-sm text-white flex items-center justify-center rounded-md px-4 whitespace-nowrap`}
          onClick={onClick}>
          $ {property.monthlyPrice}
        </div>
      </div>
    );
  };

  return (
    <div className="relative w-full h-full">
      <GoogleMapReact
        bootstrapURLKeys={{
          key: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY!,
        }}
        defaultCenter={center}
        defaultZoom={10}
        options={{
          fullscreenControl: true,
          zoomControl: true,
          gestureHandling: 'greedy',
          styles: airbnbMapStyle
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
                setClose(prev => !prev);
                setActiveId(property._id);
                setDragDownAndClose(prev => !prev);

                if (mapRef.current) {
                  mapRef.current.setZoom(14);
                  google.maps.event.addListenerOnce(mapRef.current, 'idle', () => {
                    panWithOffset(mapRef.current!, { lat, lng }, -250, -110);
                  });
                }
              }}
            />
          </div>
        ))}
      </GoogleMapReact>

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