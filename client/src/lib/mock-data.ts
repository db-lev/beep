// Temporary helper functions - these will be replaced with real API calls
// This file exists to prevent import errors while transitioning to real data

export const mockUsers = [
  { id: "1", name: "Dave", username: "dave", role: "Broker" },
  { id: "2", name: "Tim Smith", username: "tim.smith", role: "Sponsor" },
  { id: "3", name: "Ashley Turner", username: "ashley.turner", role: "Lender" }
];

export function getUserById(id: string) {
  return mockUsers.find(user => user.id === id) || { id, name: "Unknown User", username: "unknown", role: "Unknown" };
}

export function getDealById(id: string) {
  return { id, name: "19 Danforth Street", address: "19 Danforth Street, Hoosick Falls, NY", status: "Closing" };
}

// Format date helper
export function formatDate(date: Date | string): string {
  if (!date) return "";
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString();
}