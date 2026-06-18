import { useState, useEffect } from "react";

export default function useGeolocation() {

  const [location, setLocation] = useState(null);
  const [geoError, setGeoError] = useState(null);

  useEffect(() => {

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation({
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
        });
      },
      (err) => setGeoError(err.message)
    );

  }, []);

  return {
    location,
    geoError,
  };
}