"use client"
import React, { useEffect } from 'react';
import {
  GoogleMap,
  useLoadScript,
  Marker,
  DirectionsRenderer
} from "@react-google-maps/api";
import MapSearch from './mapSearch';
import { Box, Flex } from '@chakra-ui/react';
import useCustomTheme from '@/hooks/useTheme';
import LoadingAnimation from '@/components/shared/loadingAnimation';
import { CustomButton } from '@/components/shared';
import { useMapModal } from '@/store/useMapModal';
// import { toaster } from '@/components/ui/toaster';

export interface ParsedMapPlaceDetails {
    address?: string;
    locationDetails?: string;
    state?: string;
    lga?: string;
    city?: string;
    street?: string;
    country?: string;
    zipcode?: string;
    placeIds?: string;
    latlng?: string;
}

export function extractPlaceDetails(
    geocodeResult: any,
    fallbackAddress?: string,
    coords?: { lat?: number; lng?: number }
): ParsedMapPlaceDetails {
    const components: Array<{ long_name: string; types: string[] }> =
        geocodeResult?.address_components || [];
    const findComp = (type: string) =>
        components.find((c) => c.types?.includes(type))?.long_name || "";

    const streetNumber = findComp("street_number");
    const route = findComp("route");
    const street = [streetNumber, route].filter(Boolean).join(" ");
    const lga =
        findComp("administrative_area_level_2") ||
        findComp("sublocality_level_1") ||
        findComp("sublocality") ||
        findComp("locality");
    const city =
        findComp("locality") ||
        findComp("administrative_area_level_2") ||
        findComp("sublocality");
    const state = findComp("administrative_area_level_1");
    const country = findComp("country");
    const zipcode = findComp("postal_code");
    const formatted = geocodeResult?.formatted_address || fallbackAddress || "";
    const latlng =
        coords?.lat !== undefined && coords?.lng !== undefined
            ? `${coords.lat} ${coords.lng}`
            : undefined;

    return {
        address: formatted,
        locationDetails: formatted,
        state,
        lga,
        city,
        street,
        country,
        zipcode,
        placeIds: geocodeResult?.place_id || state,
        latlng,
    };
}

interface Props {
  hidesearch?: boolean,
  height?: string,
  view?: boolean,
  latlng?: any,
  zoom?: number | undefined,
  setMyLocat?: any,
  marker?: any,
  setMarker?: any,
  setAddress?: any,
  setState?: any,
  onPlaceDetails?: (details: ParsedMapPlaceDetails) => void,
  onDone?: () => void
}


function MapView(props: Props) {
  const {
    hidesearch,
    height,
    latlng,
    zoom,
    view,
    setMyLocat,
    marker,
    setMarker,
    setAddress,
    setState,
    onPlaceDetails,
    onDone
  } = props


  const [directionsResponse, setDirectionsResponse] = React.useState(null);

  const containerStyle = {
    width: '100%',
    height: height ? height : '47vh',
    borderRadiusBottom: "16px"
  };


  const { setOpen } = useMapModal((state) => state)


  const options = {
    disableDefaultUI: true,
    zoomControl: zoom ? false : true,
  };

  const [center, setCenter] = React.useState({} as any)
  const [myLocaton, setMyLocaton] = React.useState({} as any)

  const { isLoaded, loadError } = useLoadScript({
    googleMapsApiKey: 'AIzaSyCk55j_rxvh2Xwau4ifeyzl2uSv4W6nbw0',
    libraries: ["places"],
  });

  // const [map, setMap] = React.useState(null)

  const mapRef: any = React.useRef(null);
  const onMapLoad = React.useCallback((map: any) => {
    mapRef.current = map;
  }, []);

  // const onUnmount = React.useCallback(function callback(map: any) {
  //   setMap(null)
  // }, [])

  const panTo = React.useCallback(({ lat, lng }: any) => {
    mapRef.current.panTo({ lat, lng });
    mapRef.current.setZoom(14);
  }, []);

  const onMapClick = React.useCallback((e: any) => {
    if (!hidesearch) {
      const geocoder = new google.maps.Geocoder();
      geocoder.geocode(
        { location: { lat: e.latLng.lat(), lng: e.latLng.lng() } },
        (results: any, status: any) => {
          if (status === 'OK' && results[0]) {

            let address = results[0].formatted_address
            let newState = results[0]?.address_components[results[0]?.address_components?.length - 1]?.types[0] === "country" ? results[0]?.address_components[results[0]?.address_components?.length - 2]?.long_name : results[0]?.address_components[results[0]?.address_components?.length - 3]?.long_name

            setState(newState);
            setAddress(address);
            onPlaceDetails?.(
              extractPlaceDetails(results[0], address, {
                lat: e.latLng.lat(),
                lng: e.latLng.lng(),
              })
            );
          } else {
            console.error('Error fetching address:', status);
          }
        }
      );

      setMarker({
        lat: e.latLng.lat(),
        lng: e.latLng.lng(),
      })
    }
  }, []);

  useEffect(() => {
    if (latlng) {
      setCenter({
        lat: Number(latlng.split(" ")[0]),
        lng: Number(latlng.split(" ")[1]),
      })
      setMarker({
        lat: Number(latlng.split(" ")[0]),
        lng: Number(latlng.split(" ")[1]),
      })
    } else {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setCenter({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
        },
        () =>
          setCenter({
            lat: 9.0820,
            lng: 8.6753,
          })

      );
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setMyLocaton({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
        if (hidesearch) {
          setMyLocat({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
        }
      }
    );
  }, []) 

  const {
    mainBackgroundColor,
  } = useCustomTheme();

  return (
    <Box width={"full"} mt={"3"} h={height ? height : '47vh'} rounded={"24px"} position={"relative"} bgColor={mainBackgroundColor} >
      <LoadingAnimation loading={!isLoaded} >
        <GoogleMap
          mapContainerStyle={containerStyle}
          center={center}
          options={options}
          zoom={zoom ? zoom : 14}
          onLoad={onMapLoad}
          // onUnmount={onUnmount}
          onClick={onMapClick}>
          {/* <UserLocation panTo={panTo}/>   */}
          {!hidesearch && (
            <MapSearch setState={setState} setMarker={setMarker} setAddress={setAddress} onPlaceDetails={onPlaceDetails} center={center} panTo={panTo} />
          )}
          {directionsResponse && (
            <DirectionsRenderer directions={directionsResponse} />
          )}
          {marker?.lat && (
            <Marker
              position={{ lat: marker.lat, lng: marker.lng }}
            />
          )}
        </GoogleMap>
      </LoadingAnimation>
      {!view && (
        <Flex w={"fit"} pos={"absolute"} bottom={"3"} right={"3"} >
          <CustomButton
            borderRadius={"999px"}
            onClick={() => {
              setOpen(false);
              onDone?.();
            }}
            width={"80px"}
            height={"40px"}
            fontSize={"14px"}
            text={"Done"}
          />
        </Flex>
      )}
    </Box>
  )
}

export default MapView
