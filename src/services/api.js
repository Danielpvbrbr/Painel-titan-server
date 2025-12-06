const API_URL = "http://127.0.0.1:8001";

export const getAccounts = (user) =>
  fetch(`${API_URL}/api/get-data/${user}`).then(res => res.json());

export const getStats = (user) =>
  fetch(`${API_URL}/api/stats/${user}`).then(res => res.json());
