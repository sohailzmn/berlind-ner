import { useEffect, useMemo, useRef } from 'react';
import { Driver, Ride } from '../context/DispatchContext';

const BERLIN_DEFAULT: [number, number] = [52.520008, 13.404954];

export function VehicleMap({ drivers, rides }: { drivers: Driver[]; rides: Ride[] }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<ReturnType<typeof L.map> | null>(null);
  const layersRef = useRef<{
    driverLayer: ReturnType<typeof L.layerGroup>;
    pickupLayer: ReturnType<typeof L.layerGroup>;
    dropoffLayer: ReturnType<typeof L.layerGroup>;
    routeLayer: ReturnType<typeof L.layerGroup>;
  } | null>(null);

  const bounds = useMemo(() => {
    const coordinateList: Array<[number, number]> = [];
    drivers.forEach((driver) => {
      coordinateList.push([driver.location.lat, driver.location.lng]);
    });
    rides.forEach((ride) => {
      coordinateList.push([ride.pickup.coordinates.lat, ride.pickup.coordinates.lng]);
      coordinateList.push([ride.dropoff.coordinates.lat, ride.dropoff.coordinates.lng]);
      ride.route?.forEach((point) => {
        coordinateList.push([point.lat, point.lng]);
      });
    });
    return coordinateList;
  }, [drivers, rides]);

  useEffect(() => {
    if (!containerRef.current || mapRef.current || typeof L === 'undefined') {
      return;
    }

    const map = L.map(containerRef.current).setView(BERLIN_DEFAULT, 12);
    const attribution = "&copy; <a href='https://www.openstreetmap.org/copyright'>OpenStreetMap</a>-Mitwirkende";
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution,
      maxZoom: 19,
    }).addTo(map);

    layersRef.current = {
      driverLayer: L.layerGroup().addTo(map),
      pickupLayer: L.layerGroup().addTo(map),
      dropoffLayer: L.layerGroup().addTo(map),
      routeLayer: L.layerGroup().addTo(map),
    };

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      layersRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!mapRef.current || !layersRef.current || typeof L === 'undefined') {
      return;
    }

    const { driverLayer, pickupLayer, dropoffLayer, routeLayer } = layersRef.current;
    driverLayer.clearLayers();
    pickupLayer.clearLayers();
    dropoffLayer.clearLayers();
    routeLayer.clearLayers();

    const latLngBounds = L.latLngBounds([]);

    drivers.forEach((driver) => {
      const marker = L.marker([driver.location.lat, driver.location.lng], {
        title: driver.name,
      }).addTo(driverLayer);
      marker.bindPopup(
        `<strong>${driver.name}</strong><br />${driver.vehicle}<br />${driver.phone}<br />Status: ${driver.status.toUpperCase()}`,
      );
      latLngBounds.extend(marker.getLatLng());
    });

    rides.forEach((ride) => {
      const pickupPoint = L.circleMarker([ride.pickup.coordinates.lat, ride.pickup.coordinates.lng], {
        radius: 8,
        color: '#2563eb',
        fillColor: '#2563eb',
        fillOpacity: 0.7,
      }).addTo(pickupLayer);
      pickupPoint.bindPopup(`<strong>Abholung</strong><br />${ride.pickup.address}`);
      latLngBounds.extend(pickupPoint.getLatLng());

      const dropoffPoint = L.circleMarker([ride.dropoff.coordinates.lat, ride.dropoff.coordinates.lng], {
        radius: 8,
        color: '#f97316',
        fillColor: '#f97316',
        fillOpacity: 0.7,
      }).addTo(dropoffLayer);
      dropoffPoint.bindPopup(`<strong>Ziel</strong><br />${ride.dropoff.address}`);
      latLngBounds.extend(dropoffPoint.getLatLng());

      if (ride.route && ride.route.length > 0 && ride.status !== 'abgeschlossen') {
        const polyline = L.polyline(
          ride.route.map((point) => [point.lat, point.lng]),
          {
            color: '#0ea5e9',
            weight: 3,
            opacity: 0.6,
          },
        ).addTo(routeLayer);
        if (typeof ride.routeDistanceKm === 'number' || typeof ride.routeDurationMin === 'number') {
          const distanceText =
            typeof ride.routeDistanceKm === 'number' ? `${ride.routeDistanceKm.toFixed(1)} km` : undefined;
          const durationText =
            typeof ride.routeDurationMin === 'number' ? `ca. ${Math.round(ride.routeDurationMin)} Minuten` : undefined;
          const text = [distanceText, durationText].filter(Boolean).join(' · ');
          if (text) {
            polyline.bindPopup(`<strong>Disposition</strong><br />${text}`);
          }
        }
        latLngBounds.extend(polyline.getBounds());
      }
    });

    if (bounds.length > 0 && latLngBounds.isValid()) {
      mapRef.current.fitBounds(latLngBounds.pad(0.15), { maxZoom: 15 });
    } else {
      mapRef.current.setView(BERLIN_DEFAULT, 12);
    }
  }, [bounds, drivers, rides]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-slate-900">Live-Karte</h3>
        <p className="text-xs text-slate-500">
          OpenStreetMap Tiles · OSRM-Routen · aktualisiert mit echten Geokodierungen
        </p>
      </div>
      <div ref={containerRef} className="h-80 w-full overflow-hidden rounded-2xl border border-slate-200" />
    </div>
  );
}
