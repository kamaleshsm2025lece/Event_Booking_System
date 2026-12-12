const isLocalFrontend = ["localhost", "127.0.0.1"].includes(window.location.hostname);
const configuredApiUrl = import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, "");
// const API_BASE = configuredApiUrl
//   ? (configuredApiUrl.endsWith("/api") ? configuredApiUrl : `${configuredApiUrl}/api`)
//   : (isLocalFrontend ? `http://${window.location.hostname}:5000/api` : "");
const API_BASE = 'https://event-booking-system-4b5d.onrender.com/api'

export const getToken = () => localStorage.getItem("eventhub-token");
export const saveToken = (token) => localStorage.setItem("eventhub-token", token);
export const clearToken = () => localStorage.removeItem("eventhub-token");

async function request(path, options = {}) {
  if (!API_BASE) {
    throw new Error("API URL is not configured. Set VITE_API_URL in Vercel to your Render API URL.");
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);
  const token = getToken();
  try {
    const response = await fetch(`${API_BASE}${path}`, {
      ...options,
      signal: controller.signal,
      headers: {
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers
      }
    });
    const data = await response.json().catch(() => ({}));
    if (response.status === 401 && token && path !== "/auth/login") {
      clearToken();
      window.dispatchEvent(new Event("eventhub:session-expired"));
    }
    if (!response.ok) throw new Error(data.message || `Request failed (${response.status})`);
    return data;
  } catch (error) {
    if (error.name === "AbortError") throw new Error("The server took too long to respond. Please try again.");
    if (error instanceof TypeError) throw new Error("Could not reach the API. Check that the backend is running.");
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

const json = (method, value) => ({ method, body: JSON.stringify(value) });

export const login = (credentials) => request("/auth/login", json("POST", credentials));
export const getMe = () => request("/auth/me");
export const getHealth = () => request("/health");
export const getEvents = () => request("/events");
export const createEvent = (event) => request("/events", json("POST", event));
export const updateEvent = (id, event) => request(`/events/${id}`, json("PUT", event));
export const deleteEvent = (id) => request(`/events/${id}`, { method: "DELETE" });
export const getParticipants = () => request("/participants");
export const createParticipant = (participant) => request("/participants", json("POST", participant));
export const deleteParticipant = (id) => request(`/participants/${id}`, { method: "DELETE" });
export const getRegistrations = () => request("/registrations");
export const createRegistration = (registration) => request("/registrations", json("POST", registration));
export const updateRegistration = (id, patch) => request(`/registrations/${id}`, json("PATCH", patch));
export const deleteRegistration = (id) => request(`/registrations/${id}`, { method: "DELETE" });
export const getTasks = () => request("/tasks");
export const createTask = (task) => request("/tasks", json("POST", task));
export const updateTask = (id, patch) => request(`/tasks/${id}`, json("PATCH", patch));
export const deleteTask = (id) => request(`/tasks/${id}`, { method: "DELETE" });

export const getCatalog = (category = "All") => request(`/catalog${category === "All" ? "" : `?category=${encodeURIComponent(category)}`}`);
export const createPublicReview = (review) => request("/catalog/reviews", json("POST", review));
export const createPublicBooking = (booking) => request("/bookings", json("POST", booking));
export const getPublicBooking = (reference) => request(`/bookings/${encodeURIComponent(reference)}`);
export const payDemoBooking = (reference) => request(`/bookings/${encodeURIComponent(reference)}/demo-payment`, { method: "POST" });
export const getBookings = () => request("/bookings");
export const updateBooking = (id, patch) => request(`/bookings/${id}`, json("PATCH", patch));
export const deleteBooking = (id) => request(`/bookings/${id}`, { method: "DELETE" });
export const validateDiscount = (code, total) => request("/discounts/validate", json("POST", { code, total }));

const adminPath = (resource) => `/admin/${encodeURIComponent(resource)}`;
export const getAdminResource = (resource) => request(adminPath(resource));
export const createAdminRecord = (resource, record) => request(adminPath(resource), json("POST", record));
export const updateAdminRecord = (resource, id, patch) => request(`${adminPath(resource)}/${id}`, json("PATCH", patch));
export const deleteAdminRecord = (resource, id) => request(`${adminPath(resource)}/${id}`, { method: "DELETE" });
export const setAssignmentStatus = (id, status) => request(`/admin/assignments/${id}/status`, json("PATCH", { status }));
export const getNotificationLogs = () => request("/admin/notifications");
export const createNotificationPreview = (notification) => request("/admin/notifications/preview", json("POST", notification));
