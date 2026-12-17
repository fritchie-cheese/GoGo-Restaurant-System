
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

// Login will be enabled once Jamie provides the actual endpoint.
export async function loginKitchenStaff(username, password) {
  throw new Error(
    "Kitchen Staff Login API is not available yet. Please wait for the Auth Service endpoint."
  );
}

// Check whether the authenticated account has the required role.
export function hasKitchenStaffRole(user) {
  return user?.role === "GoGo Kitchen Staff";
}
