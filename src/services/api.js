const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8082').replace(/\/+$/, '');
const AUTH_TOKEN_KEY = 'jwt_token';

function getUrl(path) {
  return `${API_URL}/${path.replace(/^\/+/, '')}`;
}

async function apiFetch(path, options) {
  const response = await fetch(getUrl(path), options);
  if (response.status === 401) {
    clearSession();
    window.dispatchEvent(new Event('wallet:session-expired'));
  }
  return response;
}

export function hasSession() {
  return Boolean(localStorage.getItem(AUTH_TOKEN_KEY));
}

export function clearSession() {
  localStorage.removeItem(AUTH_TOKEN_KEY);
  localStorage.removeItem('token');
}

export async function loginUser(credentials) {
  clearSession();
  const response = await apiFetch('/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(credentials),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || 'Credenciales inválidas');
  }

  const data = await response.json();
  if (typeof data.token !== 'string' || !data.token) {
    throw new Error('La API no devolvió un token de sesión válido');
  }

  localStorage.setItem(AUTH_TOKEN_KEY, data.token);
  return data;
}

// Función auxiliar para obtener el header con el token
function getAuthHeaders() {
  const headers = { 'Content-Type': 'application/json' };
  const token = localStorage.getItem(AUTH_TOKEN_KEY);
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}

export const registerUser = async (userData) => {
  const response = await apiFetch('/register', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(userData),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || 'Error al registrar el usuario');
  }

  return response.json();
};

// Función para registrar una nueva transacción
export async function createTransaction(transactionData) {
  const fromId = transactionData.from_account_id || transactionData.fromAccountId;
  const toId = transactionData.to_account_id || transactionData.toAccountId;
  const amount = transactionData.amount_minor_units;
  if (typeof amount !== 'string' || !/^[1-9]\d{0,18}$/.test(amount) || BigInt(amount) > 9223372036854775807n) {
    throw new Error('El monto debe expresarse como unidades menores enteras válidas');
  }

  const response = await apiFetch('/transactions', {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({
      from_account_id: fromId,
      to_account_id: toId,
      amount
    }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || 'Error al procesar la transacción');
  }

  return await response.json();
}
// Obtener el saldo y datos generales del dashboard
export async function getDashboardData() {
  const response = await apiFetch('/dashboard', {
    method: 'GET',
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    throw new Error('No se pudo cargar la información del dashboard');
  }

  return await response.json();
}

// Obtener el historial de movimientos
export async function getTransactions() {
  const response = await apiFetch('/transactions', {
    method: 'GET',
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    throw new Error('No se pudo cargar el historial de movimientos');
  }

  return await response.json();
}

// Obtener datos del perfil y saldo de cuenta
export async function getProfile() {
  const response = await apiFetch('/profile', {
    method: 'GET',
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    throw new Error('No se pudo cargar la información del perfil');
  }

  return await response.json();
}

// Actualizar datos del usuario (Ej: Correo)
export async function updateProfile(userData) {
  const response = await apiFetch('/profile', {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify(userData),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || 'Error al actualizar el perfil');
  }

  return await response.json();
}

// Eliminar la cuenta de usuario permanentemente
export async function deleteProfile() {
  const response = await apiFetch('/profile', {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    throw new Error('No se pudo eliminar la cuenta');
  }

  return await response.json();
}

export const getAvailableAccounts = async () => {
  const response = await apiFetch('/accounts', {
    method: 'GET',
    headers: getAuthHeaders(), // Usa el helper de autenticación global de tu api.js
  });

  if (!response.ok) {
    throw new Error('No se pudieron cargar las cuentas disponibles');
  }

  return response.json();
};