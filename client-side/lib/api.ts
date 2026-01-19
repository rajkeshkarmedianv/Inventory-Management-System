const API_BASE_URL = "http://localhost:3000/api"

export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = localStorage.getItem("token")
  
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string> || {}),
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  })

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: "Request failed" }))
    throw new Error(error.message || `HTTP error! status: ${response.status}`)
  }

  const data = await response.json()
  return data.data || data
}

// Auth APIs
export const authApi = {
  login: (email: string, password: string) =>
    apiRequest<{ user: any; accessToken: string }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  
  register: (email: string, password: string) =>
    apiRequest<{ user: any; accessToken: string }>("/auth/register", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  
  getProfile: () => apiRequest<any>("/auth/profile"),
  
  createUser: (userData: any) =>
    apiRequest<any>("/auth/create-user", {
      method: "POST",
      body: JSON.stringify(userData),
    }),
}

// Users APIs
export const usersApi = {
  getAll: (params?: Record<string, any>) => {
    const query = new URLSearchParams(params).toString()
    return apiRequest<any>(`/users${query ? `?${query}` : ""}`)
  },
  
  getById: (id: number) => apiRequest<any>(`/users/${id}`),
  
  create: (userData: any) =>
    apiRequest<any>("/users", {
      method: "POST",
      body: JSON.stringify(userData),
    }),
  
  update: (id: number, userData: any) =>
    apiRequest<any>(`/users/${id}`, {
      method: "PATCH",
      body: JSON.stringify(userData),
    }),
  
  delete: (id: number) =>
    apiRequest<any>(`/users/${id}`, {
      method: "DELETE",
    }),
}

// Products APIs
export const productsApi = {
  getAll: (params?: Record<string, any>) => {
    const query = new URLSearchParams(params).toString()
    return apiRequest<any>(`/products${query ? `?${query}` : ""}`)
  },
  
  getById: (id: number) => apiRequest<any>(`/products/${id}`),
  
  create: (productData: any) =>
    apiRequest<any>("/products", {
      method: "POST",
      body: JSON.stringify(productData),
    }),
  
  update: (id: number, productData: any) =>
    apiRequest<any>(`/products/${id}`, {
      method: "PATCH",
      body: JSON.stringify(productData),
    }),
  
  delete: (id: number) =>
    apiRequest<any>(`/products/${id}`, {
      method: "DELETE",
    }),
  
  getStats: () => apiRequest<any>("/products/stats"),
}

// Inventory APIs
export const inventoryApi = {
  getAll: (params?: Record<string, any>) => {
    const query = new URLSearchParams(params).toString()
    return apiRequest<any>(`/inventory${query ? `?${query}` : ""}`)
  },
  
  getById: (id: number) => apiRequest<any>(`/inventory/${id}`),
  
  create: (inventoryData: any) =>
    apiRequest<any>("/inventory", {
      method: "POST",
      body: JSON.stringify(inventoryData),
    }),
  
  update: (id: number, inventoryData: any) =>
    apiRequest<any>(`/inventory/${id}`, {
      method: "PATCH",
      body: JSON.stringify(inventoryData),
    }),
  
  delete: (id: number) =>
    apiRequest<any>(`/inventory/${id}`, {
      method: "DELETE",
    }),
  
  getStats: () => apiRequest<any>("/inventory/stats"),
  
  getLowStock: (threshold?: number) =>
    apiRequest<any>(`/inventory/low-stock${threshold ? `?threshold=${threshold}` : ""}`),
}
