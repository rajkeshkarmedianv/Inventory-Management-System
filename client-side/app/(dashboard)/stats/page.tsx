/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"

import { useEffect, useState } from "react"
import { useQuery } from "@tanstack/react-query"
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from "recharts"
import Link from "next/link"

/* ================= TYPES ================= */

interface InventoryStats {
  totalItems: number
  inStockItems: number
  outOfStockItems: number
  totalQuantity: number
  averageQuantity: string
}

/* ================= API ================= */

const fetchInventoryStats = async (token: string): Promise<InventoryStats> => {
  const res = await fetch(
    "http://localhost:3000/api/inventory/stats",
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  )

  if (!res.ok) {
    throw new Error("Failed to fetch inventory stats")
  }

  const json = await res.json()
  return json.data
}

const fetchLowStock = async (token: string) => {
  const res = await fetch(
    "http://localhost:3000/api/inventory/low-stock",
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  )

  if (!res.ok) {
    throw new Error("Failed to fetch low stock items")
  }

  const json = await res.json()
  return json.data
}

/* ================= PAGE ================= */

export default function InventoryStatsPage() {
  const [token, setToken] = useState<string | null>(null)

  useEffect(() => {
    const t = localStorage.getItem("token")
    setToken(t)
  }, [])

  const { data: stats, isLoading } = useQuery({
    queryKey: ["inventory-stats"],
    queryFn: () => fetchInventoryStats(token as string),
    enabled: !!token,
  })

  const { data: lowStock = [] } = useQuery({
    queryKey: ["low-stock"],
    queryFn: () => fetchLowStock(token as string),
    enabled: !!token,
  })

  if (!token) {
    return <p className="p-6">Checking authentication…</p>
  }

  if (isLoading) {
    return <p className="p-6">Loading inventory stats…</p>
  }

  const pieData = [
    { name: "In Stock", value: stats!.inStockItems },
    { name: "Out of Stock", value: stats!.outOfStockItems },
  ]

  const COLORS = ["#22c55e", "#ef4444"]

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">

        {/* HEADER */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">Inventory Stats</h1>
            <p className="text-gray-500">
              Overview of inventory health
            </p>
          </div>

          <Link
            href="/inventory"
            className="px-4 py-2 border rounded"
          >
            ← Back to Inventory
          </Link>
        </div>

        {/* CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <StatCard label="Total Items" value={stats!.totalItems} />
          <StatCard label="Total Quantity" value={stats!.totalQuantity} />
          <StatCard label="Avg Quantity" value={stats!.averageQuantity} />
          <StatCard label="Low Stock Items" value={lowStock.length} />
        </div>

        {/* PIE CHART */}
        <div className="bg-white p-6 rounded-xl shadow border">
          <h2 className="text-xl font-semibold mb-4">
            Stock Status
          </h2>

          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={70}
                  outerRadius={100}
                  paddingAngle={5}
                >
                  {pieData.map((_, index) => (
                    <Cell
                      key={index}
                      fill={COLORS[index]}
                    />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* LOW STOCK TABLE */}
        <div className="bg-white rounded-xl shadow border overflow-x-auto">
          <h2 className="text-xl font-semibold p-4">
            Low Stock Items
          </h2>

          {lowStock.length === 0 ? (
            <p className="p-4 text-gray-500">
              No low stock items 🎉
            </p>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-gray-100">
                <tr>
                  <th className="px-4 py-2 text-left">Product</th>
                  <th className="px-4 py-2 text-left">Quantity</th>
                  <th className="px-4 py-2 text-left">Status</th>
                </tr>
              </thead>
              <tbody>
                {lowStock.map((item: any) => (
                  <tr key={item.id} className="border-t">
                    <td className="px-4 py-2">
                      {item.product.name}
                    </td>
                    <td className="px-4 py-2">
                      {item.quantity}
                    </td>
                    <td className="px-4 py-2 text-red-600">
                      Low Stock
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

      </div>
    </div>
  )
}

/* ================= COMPONENT ================= */

function StatCard({
  label,
  value,
}: {
  label: string
  value: number | string
}) {
  return (
    <div className="bg-white p-4 rounded-xl shadow border">
      <p className="text-sm text-gray-500">{label}</p>
      <p className="text-2xl font-bold mt-1">{value}</p>
    </div>
  )
}
