const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers
    }
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || `Request failed (${response.status})`);
  }
  return data;
}

export const getHealth = () => request("/health");
export const getEvents = () => request("/events");
export const createEvent = (event) => request("/events", {
  method: "POST",
  body: JSON.stringify(event)
});
export const updateEvent = (id, event) => request(`/events/${id}`, {
  method: "PUT",
  body: JSON.stringify(event)
});
export const deleteEvent = (id) => request(`/events/${id}`, {
  method: "DELETE"
});
export const getParticipants = () => request("/participants");
export const createParticipant = (participant) => request("/participants", {
  method: "POST",
  body: JSON.stringify(participant)
});
