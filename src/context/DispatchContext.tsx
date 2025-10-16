/* eslint-disable react-refresh/only-export-components */
import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

export type Coordinates = {
  lat: number;
  lng: number;
};

export type RideStatus = 'offen' | 'zugewiesen' | 'unterwegs' | 'abgeschlossen';

export type DriverStatus = 'frei' | 'eingeteilt' | 'unterwegs';

export interface LocationPoint {
  address: string;
  coordinates: Coordinates;
}

export interface Ride {
  id: string;
  passengerName: string;
  contactNumber: string;
  pickup: LocationPoint;
  dropoff: LocationPoint;
  scheduledTime: string;
  passengers: number;
  notes?: string;
  createdAt: string;
  status: RideStatus;
  driverId?: string;
  route?: Coordinates[];
  routeDistanceKm?: number;
  routeDurationMin?: number;
}

export interface Driver {
  id: string;
  name: string;
  phone: string;
  vehicle: string;
  status: DriverStatus;
  location: Coordinates;
  photoUrl?: string;
}

export interface RideInput {
  passengerName: string;
  contactNumber: string;
  pickupAddress: string;
  dropoffAddress: string;
  scheduledTime: string;
  passengers: number;
  notes?: string;
}

export interface DriverInput {
  name: string;
  phone: string;
  vehicle: string;
  baseAddress?: string;
  photoUrl?: string;
}

export type DispatchErrorCode = 'geocode_rate_limit' | 'geocode_no_result' | 'geocode_failed';

export class DispatchError extends Error {
  code: DispatchErrorCode;
  details?: string;

  constructor(code: DispatchErrorCode, message: string, details?: string) {
    super(message);
    this.name = 'DispatchError';
    this.code = code;
    this.details = details;
  }
}

interface DispatchContextValue {
  isReady: boolean;
  rides: Ride[];
  drivers: Driver[];
  addRide: (ride: RideInput) => Promise<Ride>;
  addDriver: (driver: DriverInput) => Promise<Driver>;
  assignDriver: (rideId: string, driverId: string) => void;
  updateRideStatus: (rideId: string, status: RideStatus) => void;
  updateDriverLocation: (driverId: string, location: Coordinates) => void;
}

const DispatchContext = createContext<DispatchContextValue | undefined>(undefined);

const STORAGE_KEYS = {
  rides: 'berlin-dispatch:rides',
  drivers: 'berlin-dispatch:drivers',
  seeded: 'berlin-dispatch:seeded',
};

const NOMINATIM_BASE = 'https://nominatim.openstreetmap.org/search';
const OSRM_BASE = 'https://router.project-osrm.org/route/v1/driving';

const randomInRange = (min: number, max: number) => Math.random() * (max - min) + min;

const generateId = () => Math.random().toString(36).slice(2, 10);

interface RandomUserApiResponse {
  results: Array<{
    name: { first: string; last: string };
    phone: string;
    picture?: { thumbnail?: string };
  }>;
}

const geocodeAddress = async (address: string): Promise<LocationPoint> => {
  const params = new URLSearchParams({
    format: 'jsonv2',
    limit: '1',
    email: 'info@berlindispatch.example',
    q: address,
  });
  const url = `${NOMINATIM_BASE}?${params.toString()}`;
  const response = await fetch(url, {
    headers: {
      Accept: 'application/json',
      'Accept-Language': 'de-DE',
    },
  });

  if (!response.ok) {
    if (response.status === 429) {
      throw new DispatchError(
        'geocode_rate_limit',
        'Das tägliche Limit des OpenStreetMap-Geokodierungsdienstes wurde erreicht.',
      );
    }

    throw new DispatchError(
      'geocode_failed',
      'Die Adresse konnte nicht geokodiert werden. Bitte überprüfen Sie Ihre Eingabe.',
      `Statuscode: ${response.status}`,
    );
  }

  const results: Array<{ lat: string; lon: string } & Record<string, unknown>> = await response.json();
  const bestMatch = results[0];

  if (!bestMatch) {
    throw new DispatchError('geocode_no_result', 'Für die angegebene Adresse wurde kein Treffer gefunden.');
  }

  return {
    address,
    coordinates: {
      lat: Number.parseFloat(bestMatch.lat),
      lng: Number.parseFloat(bestMatch.lon),
    },
  };
};

const fetchRoute = async (
  from: Coordinates,
  to: Coordinates,
): Promise<{ coordinates: Coordinates[]; distanceKm?: number; durationMin?: number }> => {
  const url = `${OSRM_BASE}/${from.lng},${from.lat};${to.lng},${to.lat}?overview=full&geometries=geojson`;
  const response = await fetch(url);

  if (!response.ok) {
    return { coordinates: [from, to] };
  }

  const data: {
    routes?: Array<{
      geometry?: { coordinates?: Array<[number, number]> };
      distance?: number;
      duration?: number;
    }>;
  } = await response.json();

  const geometry = data.routes?.[0]?.geometry?.coordinates;
  if (!geometry || geometry.length === 0) {
    return { coordinates: [from, to] };
  }

  const coordinates = geometry.map(([lng, lat]) => ({ lat, lng }));
  const distance = data.routes?.[0]?.distance;
  const duration = data.routes?.[0]?.duration;

  return {
    coordinates,
    distanceKm: typeof distance === 'number' ? Number(distance / 1000) : undefined,
    durationMin: typeof duration === 'number' ? Number(duration / 60) : undefined,
  };
};

const mapDriverStatus = (rides: Ride[], driverId: string, fallback: DriverStatus): DriverStatus => {
  const active = rides.filter((ride) => ride.driverId === driverId && ride.status !== 'abgeschlossen');
  if (active.some((ride) => ride.status === 'unterwegs')) {
    return 'unterwegs';
  }
  if (active.length > 0) {
    return 'eingeteilt';
  }
  return fallback;
};

type SimulationState = {
  driverId: string;
  coordinates: Coordinates[];
  index: number;
  timer: ReturnType<typeof setInterval>;
};

export function DispatchProvider({ children }: { children: ReactNode }) {
  const [isReady, setIsReady] = useState(false);
  const [rides, setRides] = useState<Ride[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const simulationsRef = useRef<Record<string, SimulationState>>({});
  const pendingRouteEnrichment = useRef<Set<string>>(new Set());

  useEffect(() => {
    let cancelled = false;

    const bootstrap = async () => {
      try {
        const storedRides = localStorage.getItem(STORAGE_KEYS.rides);
        const storedDrivers = localStorage.getItem(STORAGE_KEYS.drivers);

        if (storedDrivers) {
          const parsed = JSON.parse(storedDrivers) as Driver[];
          if (!cancelled) {
            setDrivers(parsed);
          }
        } else {
          const fetchedDrivers = await fetch('https://randomuser.me/api/?results=4&nat=de')
            .then((res) => res.json() as Promise<RandomUserApiResponse>);
          const nextDrivers: Driver[] = fetchedDrivers.results.map((item): Driver => ({
            id: generateId(),
            name: `${item.name.first} ${item.name.last}`,
            phone: item.phone,
            vehicle: `${['Mercedes', 'Volkswagen', 'BMW', 'Tesla'][Math.floor(Math.random() * 4)]} ${
              ['E-Klasse', 'ID.4', 'i5', 'Model Y'][Math.floor(Math.random() * 4)]
            }`,
            status: 'frei',
            location: {
              lat: randomInRange(52.48, 52.56),
              lng: randomInRange(13.34, 13.47),
            },
            photoUrl: item.picture?.thumbnail,
          }));

          if (!cancelled) {
            setDrivers(nextDrivers);
          }
        }

        if (storedRides) {
          const parsed = JSON.parse(storedRides) as Ride[];
          const hasValidStructure = Array.isArray(parsed) && parsed.every((ride) => ride.pickup && ride.dropoff);
          if (!cancelled) {
            setRides(hasValidStructure ? parsed : []);
          }
        } else if (!localStorage.getItem(STORAGE_KEYS.seeded)) {
          const seedData: RideInput[] = [
            {
              passengerName: 'Lukas Schneider',
              contactNumber: '+49 171 234567',
              pickupAddress: 'Alexanderplatz 1, 10178 Berlin',
              dropoffAddress: 'Flughafen BER Terminal 1, 12529 Schönefeld',
              scheduledTime: new Date(Date.now() + 30 * 60000).toISOString(),
              passengers: 2,
              notes: '2x Koffer',
            },
            {
              passengerName: 'Anja Fischer',
              contactNumber: '+49 170 987654',
              pickupAddress: 'Friedrichstraße 76, 10117 Berlin',
              dropoffAddress: 'Hotel Adlon Kempinski, Unter den Linden 77, 10117 Berlin',
              scheduledTime: new Date(Date.now() + 10 * 60000).toISOString(),
              passengers: 1,
              notes: 'VIP Betreuung',
            },
          ];

          const seededRides: Ride[] = [];
          for (const [index, seed] of seedData.entries()) {
            try {
              const pickup = await geocodeAddress(seed.pickupAddress);
              const dropoff = await geocodeAddress(seed.dropoffAddress);
              const route = await fetchRoute(pickup.coordinates, dropoff.coordinates);
              seededRides.push({
                id: generateId(),
                passengerName: seed.passengerName,
                contactNumber: seed.contactNumber,
                pickup,
                dropoff,
                scheduledTime: new Date(seed.scheduledTime).toISOString(),
                passengers: seed.passengers,
                notes: seed.notes,
                createdAt: new Date(Date.now() - index * 15 * 60000).toISOString(),
                status: 'offen',
                driverId: undefined,
                route: route.coordinates,
                routeDistanceKm: route.distanceKm,
                routeDurationMin: route.durationMin,
              });
            } catch (error) {
              console.error('Fehler beim Initialisieren einer Fahrt', error);
            }
          }

          if (!cancelled) {
            setRides(seededRides);
            localStorage.setItem(STORAGE_KEYS.seeded, 'true');
          }
        }
      } catch (error) {
        console.error('Fehler beim Laden der Dispatch-Daten', error);
      } finally {
        if (!cancelled) {
          setIsReady(true);
        }
      }
    };

    bootstrap();

    return () => {
      cancelled = true;
      const { current: simulationMap } = simulationsRef;
      Object.values(simulationMap).forEach((simulation) => {
        clearInterval(simulation.timer);
      });
    };
  }, []);

  useEffect(() => {
    if (!isReady) return;
    localStorage.setItem(STORAGE_KEYS.rides, JSON.stringify(rides));
  }, [rides, isReady]);

  useEffect(() => {
    if (!isReady) return;
    localStorage.setItem(STORAGE_KEYS.drivers, JSON.stringify(drivers));
  }, [drivers, isReady]);

  const updateDriverStatus = useCallback(
    (driverId: string, nextStatus: DriverStatus, updatedRides?: Ride[]) => {
      setDrivers((prev) =>
        prev.map((driver) =>
          driver.id === driverId
            ? { ...driver, status: mapDriverStatus(updatedRides ?? rides, driverId, nextStatus) }
            : driver,
        ),
      );
    },
    [rides],
  );

  const addRide = useCallback<DispatchContextValue['addRide']>(async (rideInput) => {
    const pickup = await geocodeAddress(rideInput.pickupAddress);
    const dropoff = await geocodeAddress(rideInput.dropoffAddress);
    const route = await fetchRoute(pickup.coordinates, dropoff.coordinates);

    const ride: Ride = {
      id: generateId(),
      passengerName: rideInput.passengerName,
      contactNumber: rideInput.contactNumber,
      pickup,
      dropoff,
      scheduledTime: new Date(rideInput.scheduledTime).toISOString(),
      passengers: rideInput.passengers,
      notes: rideInput.notes,
      createdAt: new Date().toISOString(),
      status: 'offen',
      route: route.coordinates,
      routeDistanceKm: route.distanceKm,
      routeDurationMin: route.durationMin,
    };

    setRides((prev) => [ride, ...prev]);
    return ride;
  }, []);

  const addDriver = useCallback<DispatchContextValue['addDriver']>(async (driverInput) => {
    let coordinates: Coordinates = {
      lat: randomInRange(52.48, 52.56),
      lng: randomInRange(13.34, 13.47),
    };

    if (driverInput.baseAddress) {
      try {
        const result = await geocodeAddress(driverInput.baseAddress);
        coordinates = result.coordinates;
      } catch (error) {
        const reason =
          error instanceof DispatchError
            ? error.message
            : 'Adresse des Fahrers konnte nicht geokodiert werden.';
        console.warn(`${reason} Es wird eine simulierte Position verwendet.`, error);
      }
    }

    const driver: Driver = {
      id: generateId(),
      name: driverInput.name,
      phone: driverInput.phone,
      vehicle: driverInput.vehicle,
      status: 'frei',
      location: coordinates,
      photoUrl: driverInput.photoUrl,
    };

    setDrivers((prev) => [driver, ...prev]);
    return driver;
  }, []);

  const assignDriver = useCallback<DispatchContextValue['assignDriver']>(
    (rideId, driverId) => {
      let updatedRides: Ride[] = [];
      const previousDriverId = rides.find((ride) => ride.id === rideId)?.driverId;
      const nextDriverId = driverId || undefined;

      setRides((prev) => {
        updatedRides = prev.map((ride) =>
          ride.id === rideId
            ? {
                ...ride,
                driverId: nextDriverId,
                status:
                  ride.status === 'abgeschlossen'
                    ? ride.status
                    : nextDriverId
                    ? ride.status === 'unterwegs'
                      ? 'unterwegs'
                      : 'zugewiesen'
                    : 'offen',
              }
            : ride,
        );
        return updatedRides;
      });

      if (nextDriverId) {
        updateDriverStatus(nextDriverId, 'eingeteilt', updatedRides);
      }

      if (previousDriverId && previousDriverId !== nextDriverId) {
        updateDriverStatus(previousDriverId, 'frei', updatedRides);
      }
    },
    [rides, updateDriverStatus],
  );

  const updateRideStatus = useCallback<DispatchContextValue['updateRideStatus']>(
    (rideId, status) => {
      let updatedRides: Ride[] = [];
      let updatedRide: Ride | undefined;
      setRides((prev) => {
        updatedRides = prev.map((ride) => {
          if (ride.id === rideId) {
            updatedRide = { ...ride, status };
            return updatedRide;
          }
          return ride;
        });
        return updatedRides;
      });

      if (!updatedRide?.driverId) {
        return;
      }

      const driverId = updatedRide.driverId;
      const fallback: DriverStatus =
        status === 'abgeschlossen' ? 'frei' : status === 'unterwegs' ? 'unterwegs' : 'eingeteilt';

      updateDriverStatus(driverId, fallback, updatedRides);
    },
    [updateDriverStatus],
  );

  const updateDriverLocation = useCallback<DispatchContextValue['updateDriverLocation']>((driverId, location) => {
    setDrivers((prev) => prev.map((driver) => (driver.id === driverId ? { ...driver, location } : driver)));
  }, []);

  const stopSimulation = useCallback((rideId: string) => {
    const simulation = simulationsRef.current[rideId];
    if (!simulation) return;
    clearInterval(simulation.timer);
    delete simulationsRef.current[rideId];
  }, []);

  const startSimulation = useCallback(
    async (ride: Ride) => {
      if (!ride.driverId) return;
      if (simulationsRef.current[ride.id]) return;

      let coordinates = ride.route;
      if (!coordinates || coordinates.length === 0) {
        const route = await fetchRoute(ride.pickup.coordinates, ride.dropoff.coordinates);
        coordinates = route.coordinates;
        setRides((prev) =>
          prev.map((item) =>
            item.id === ride.id
              ? {
                  ...item,
                  route: route.coordinates,
                  routeDistanceKm: route.distanceKm ?? item.routeDistanceKm,
                  routeDurationMin: route.durationMin ?? item.routeDurationMin,
                }
              : item,
          ),
        );
      }

      if (!coordinates || coordinates.length === 0) {
        return;
      }

      updateDriverLocation(ride.driverId, coordinates[0]);

      let index = 0;
      const timer = setInterval(() => {
        index += 1;
        const nextPoint = coordinates[index];
        if (!nextPoint) {
          stopSimulation(ride.id);
          updateDriverLocation(ride.driverId!, ride.dropoff.coordinates);
          updateRideStatus(ride.id, 'abgeschlossen');
          return;
        }
        updateDriverLocation(ride.driverId!, nextPoint);
      }, 5000);

      simulationsRef.current[ride.id] = {
        driverId: ride.driverId,
        coordinates,
        index,
        timer,
      };
    },
    [stopSimulation, updateDriverLocation, updateRideStatus],
  );

  useEffect(() => {
    if (!isReady) return;

    rides.forEach((ride) => {
      const needsRoute =
        !ride.route ||
        ride.route.length === 0 ||
        typeof ride.routeDistanceKm !== 'number' ||
        typeof ride.routeDurationMin !== 'number';

      if (!needsRoute) {
        return;
      }

      if (pendingRouteEnrichment.current.has(ride.id)) {
        return;
      }

      pendingRouteEnrichment.current.add(ride.id);

      fetchRoute(ride.pickup.coordinates, ride.dropoff.coordinates)
        .then((route) => {
          setRides((prev) =>
            prev.map((item) =>
              item.id === ride.id
                ? {
                    ...item,
                    route: route.coordinates,
                    routeDistanceKm: route.distanceKm ?? item.routeDistanceKm,
                    routeDurationMin: route.durationMin ?? item.routeDurationMin,
                  }
                : item,
            ),
          );
        })
        .catch((error) => {
          console.error('Fehler beim Nachladen der Route', error);
        })
        .finally(() => {
          pendingRouteEnrichment.current.delete(ride.id);
        });
    });
  }, [isReady, rides]);

  useEffect(() => {
    rides.forEach((ride) => {
      if (ride.status === 'unterwegs' && ride.driverId) {
        startSimulation(ride).catch((error) => {
          console.error('Fehler bei der Routensimulation', error);
        });
      } else {
        stopSimulation(ride.id);
      }
    });
  }, [rides, startSimulation, stopSimulation]);

  const value = useMemo(
    () => ({
      isReady,
      rides,
      drivers,
      addRide,
      addDriver,
      assignDriver,
      updateRideStatus,
      updateDriverLocation,
    }),
    [
      isReady,
      rides,
      drivers,
      addRide,
      addDriver,
      assignDriver,
      updateRideStatus,
      updateDriverLocation,
    ],
  );

  return <DispatchContext.Provider value={value}>{children}</DispatchContext.Provider>;
}

export function useDispatchData() {
  const context = useContext(DispatchContext);
  if (!context) {
    throw new Error('useDispatchData muss innerhalb von DispatchProvider verwendet werden.');
  }
  return context;
}
