/* eslint-disable react-hooks/set-state-in-effect */
"use client"

import { useEffect, useState } from "react"
import { useQuery } from "@tanstack/react-query"

/* ================= API HELPERS ================= */

const getToken = () =>
  typeof window !== "undefined"
    ? localStorage.getItem("token")
    : null

const fetchProfile = async (token: string) => {
  const res = await fetch("http://localhost:3000/api/auth/profile", {
    headers: { Authorization: `Bearer ${token}` },
  })
  if (!res.ok) throw new Error("Failed to fetch profile")
  return res.json()
}

const fetchProductsCount = async (token: string) => {
  const res = await fetch("http://localhost:3000/api/products?limit=1", {
    headers: { Authorization: `Bearer ${token}` },
  })
  const json = await res.json()
  return json.data.meta.total
}

const fetchUsersStats = async (token: string) => {
  const [active, inactive] = await Promise.all([
    fetch("http://localhost:3000/api/users?isActive=true", {
      headers: { Authorization: `Bearer ${token}` },
    }).then(r => r.json()),
    fetch("http://localhost:3000/api/users?isActive=false", {
      headers: { Authorization: `Bearer ${token}` },
    }).then(r => r.json()),
  ])

  return {
    active: active.data.meta.total,
    inactive: inactive.data.meta.total,
  }
}

const fetchInventoryStats = async (token: string) => {
  const res = await fetch("http://localhost:3000/api/inventory/stats", {
    headers: { Authorization: `Bearer ${token}` },
  })
  const json = await res.json()
  return json.data
}

/* ================= PAGE ================= */

export default function DashboardPage() {
  const [token, setToken] = useState<string | null>(null)
  const [dark, setDark] = useState(false)

  useEffect(() => {
    setToken(getToken())
  }, [])

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark)
  }, [dark])

  /* ===== QUERIES ===== */

  const profileQuery = useQuery({
    queryKey: ["profile", token],
    queryFn: () => fetchProfile(token as string),
    enabled: !!token,
  })

  const productsQuery = useQuery({
    queryKey: ["products-count"],
    queryFn: () => fetchProductsCount(token as string),
    enabled: !!token,
  })

  const usersQuery = useQuery({
    queryKey: ["users-stats"],
    queryFn: () => fetchUsersStats(token as string),
    enabled: !!token,
  })

  const inventoryQuery = useQuery({
    queryKey: ["inventory-stats"],
    queryFn: () => fetchInventoryStats(token as string),
    enabled: !!token,
  })

  if (!token || profileQuery.isLoading) {
    return <p className="p-6">Loading dashboard…</p>
  }

  const user = profileQuery.data.data

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900">

      {/* ================= NAVBAR ================= */}
      <nav className="bg-white dark:bg-gray-800 px-6 py-4 flex justify-between items-center border-b">
        <h1 className="text-xl font-bold">Smart Inventory</h1>

        <div className="flex items-center gap-6">
          {/* Dark Mode */}
          <button onClick={() => setDark(!dark)}>
            {dark ? "🌞" : "🌙"}
          </button>

          {/* Profile */}
          <div className="relative group">
            <div className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold cursor-pointer">
              {user.email[0].toUpperCase()}
            </div>

            <div className="absolute right-0 mt-3 w-56 bg-white dark:bg-gray-800 shadow rounded-lg opacity-0 group-hover:opacity-100 transition">
              <div className="p-4 border-b">
                <p className="font-semibold">{user.email}</p>
                <p className="text-sm text-gray-500 capitalize">
                  {user.role}
                </p>
              </div>
              <button className="w-full text-left px-4 py-2 text-red-600">
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* ================= DASHBOARD ================= */}
      <div className="p-6 space-y-6">

        <h2 className="text-3xl font-bold">
          Welcome, Raj 👋
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">

          <Stat title="Products" value={productsQuery.data ?? 0} />
          <Stat title="Active Users" value={usersQuery.data?.active ?? 0} />
          <Stat title="Inactive Users" value={usersQuery.data?.inactive ?? 0} />
          <Stat title="In Stock Items" value={inventoryQuery.data?.inStockItems ?? 0} />
          <Stat title="Out of Stock" value={inventoryQuery.data?.outOfStockItems ?? 0} />

        </div>
      </div>
    </div>
  )
}

/* ================= CARD ================= */

function Stat({ title, value }: { title: string; value: number }) {
  return (
    <div className="bg-white dark:bg-gray-800 p-5 rounded-xl shadow border">
      <p className="text-sm text-gray-500">{title}</p>
      <h3 className="text-2xl font-bold mt-2">{value}</h3>
    </div>
  )
}
