import { createContext, ReactNode, useContext, useMemo, useState } from 'react';

type Coordinates = {
  lat: number;
  lng: number;
};

export type RideStatus = 'offen' | 'zugewiesen' | 'unterwegs' | 'abgeschlossen';

export type DriverStatus = 'frei' | 'eingeteilt' | 'unterwegs';

export interface Ride {
  id: string;
  passengerName: string;
  contactNumber: string;
  pickupAddress: string;
  dropoffAddress: string;
  scheduledTime: string;
  passengers: number;
  notes?: string;
  createdAt: string;
  status: RideStatus;
  driverId?: string;
}

export interface Driver {
  id: string;
  name: string;
  phone: string;
  vehicle: string;
  status: DriverStatus;
  location: Coordinates;
}

interface DispatchContextValue {
  rides: Ride[];
  drivers: Driver[];
  addRide: (ride: Omit<Ride, 'id' | 'status' | 'createdAt'>) => void;
  assignDriver: (rideId: string, driverId: string) => void;
  updateRideStatus: (rideId: string, status: RideStatus) => void;
  updateDriverLocation: (driverId: string, location: Coordinates) => void;
}

const DispatchContext = createContext<DispatchContextValue | undefined>(undefined);

const initialDrivers: Driver[] = [
  {
    id: 'd1',
    name: 'Sabine Müller',
    phone: '+49 30 123456',
    vehicle: 'Mercedes E-Klasse',
    status: 'frei',
    location: { lat: 52.520008, lng: 13.404954 },
  },
  {
    id: 'd2',
    name: 'Ahmed Darwish',
    phone: '+49 30 654321',
    vehicle: 'Volkswagen ID.4',
    status: 'eingeteilt',
    location: { lat: 52.515503, lng: 13.40942 },
  },
  {
    id: 'd3',
    name: 'Maria Klein',
    phone: '+49 30 482910',
    vehicle: 'Tesla Model Y',
    status: 'unterwegs',
    location: { lat: 52.527, lng: 13.37 },
  },
];

const initialRides: Ride[] = [
  {
    id: 'r1',
    passengerName: 'Lukas Schneider',
    contactNumber: '+49 171 234567',
    pickupAddress: 'Alexanderplatz 1, 10178 Berlin',
    dropoffAddress: 'Flughafen BER Terminal 1',
    scheduledTime: new Date(Date.now() + 30 * 60000).toISOString(),
    passengers: 2,
    notes: '2x Koffer',
    createdAt: new Date(Date.now() - 20 * 60000).toISOString(),
    status: 'zugewiesen',
    driverId: 'd2',
  },
  {
    id: 'r2',
    passengerName: 'Anja Fischer',
    contactNumber: '+49 170 987654',
    pickupAddress: 'Friedrichstraße 76, 10117 Berlin',
    dropoffAddress: 'Hotel Adlon Kempinski',
    scheduledTime: new Date(Date.now() + 10 * 60000).toISOString(),
    passengers: 1,
    notes: 'VIP Betreuung',
    createdAt: new Date(Date.now() - 40 * 60000).toISOString(),
    status: 'unterwegs',
    driverId: 'd3',
  },
];

const generateId = () => Math.random().toString(36).slice(2, 10);

export function DispatchProvider({ children }: { children: ReactNode }) {
  const [rides, setRides] = useState<Ride[]>(initialRides);
  const [drivers, setDrivers] = useState<Driver[]>(initialDrivers);

  const recomputeDriverStatus = (allRides: Ride[], driverId: string, fallback: DriverStatus): DriverStatus => {
    const activeRides = allRides.filter((ride) => ride.driverId === driverId && ride.status !== 'abgeschlossen');
    if (activeRides.some((ride) => ride.status === 'unterwegs')) {
      return 'unterwegs';
    }
    if (activeRides.length > 0) {
      return 'eingeteilt';
    }
    return fallback;
  };

  const addRide: DispatchContextValue['addRide'] = (rideInput) => {
    const ride: Ride = {
      ...rideInput,
      id: generateId(),
      status: 'offen',
      createdAt: new Date().toISOString(),
    };
    setRides((prev) => [ride, ...prev]);
  };

  const assignDriver: DispatchContextValue['assignDriver'] = (rideId, driverId) => {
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
                    ? 'zugewiesen'
                    : 'offen',
            }
          : ride,
      );
      return updatedRides;
    });

    setDrivers((prev) =>
      prev.map((driver) => {
        if (nextDriverId && driver.id === nextDriverId) {
          return { ...driver, status: recomputeDriverStatus(updatedRides, driver.id, 'eingeteilt') };
        }
        if (previousDriverId && previousDriverId === driver.id && previousDriverId !== nextDriverId) {
          return { ...driver, status: recomputeDriverStatus(updatedRides, driver.id, 'frei') };
        }
        return driver;
      }),
    );
  };

  const updateRideStatus: DispatchContextValue['updateRideStatus'] = (rideId, status) => {
    let updatedRides: Ride[] = [];
    setRides((prev) => {
      updatedRides = prev.map((ride) => (ride.id === rideId ? { ...ride, status } : ride));
      return updatedRides;
    });

    const ride = rides.find((item) => item.id === rideId);
    if (!ride?.driverId) {
      return;
    }

    const driverId = ride.driverId;
    const fallback: DriverStatus =
      status === 'abgeschlossen' ? 'frei' : status === 'unterwegs' ? 'unterwegs' : 'eingeteilt';

    setDrivers((prev) =>
      prev.map((driver) =>
        driver.id === driverId
          ? { ...driver, status: recomputeDriverStatus(updatedRides, driver.id, fallback) }
          : driver,
      ),
    );
  };

  const updateDriverLocation: DispatchContextValue['updateDriverLocation'] = (driverId, location) => {
    setDrivers((prev) => prev.map((driver) => (driver.id === driverId ? { ...driver, location } : driver)));
  };

  const value = useMemo(
    () => ({ rides, drivers, addRide, assignDriver, updateRideStatus, updateDriverLocation }),
    [rides, drivers],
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
