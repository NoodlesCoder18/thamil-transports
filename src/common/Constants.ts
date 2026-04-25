export const API_BASE_URL = import.meta.env.VITE_API_URL;

export const PageLinks = {
  // Auth
  LOGIN: '/login',
  LOGOUT: '/logout',

  // Pages
  DASHBOARD: '/dashboard',
  TRIPS: '/trips',
  TRIP_LIST: '/trip-list',
  VEHICLES: '/vehicles',
  DRIVERS: '/drivers',
  DRIVER_SALARY: '/driver-salary',
  REPORTS: '/reports',
  MAINTENANCE: '/maintenance',
} as const;
export const Endpoints = {
  Login: "auth/login.php",
  Logout: "auth/logout.php",
  Refresh: "auth/refresh.php",
  Protected: "protected.php",
  Trips: "trips/trips.php",
  Vehicles: "vehicles/vehicles.php",
  Drivers: "drivers/drivers.php",
  Dashboard: "dashboard/dashboard.php",
  DriverSalary: "drivers/driver_salary.php",
};

// Storage Keys
export const StorageKeys = {
  AUTH_USER: 'authUser',
  ACCESS_TOKEN: 'token',
  REFRESH_TOKEN: 'refreshToken',
};

