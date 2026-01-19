"use client"

import { useQuery } from "@tanstack/react-query"
import { useAuth } from "@/app/context/AuthContext"
import { usersApi, productsApi, inventoryApi } from "@/lib/api"
import Navbar from "@/app/components/Navbar"
import Link from "next/link"

export default function DashboardPage() {
  const { user } = useAuth()

  // Fetch stats
  const { data: usersData } = useQuery({
    queryKey: ["users-stats"],
    queryFn: () => usersApi.getAll({ limit: 1 }),
    enabled: !!user,
  })

  const { data: usersActiveData } = useQuery({
    queryKey: ["users-active"],
    queryFn: () => usersApi.getAll({ isActive: true, limit: 1 }),
    enabled: !!user,
  })

  const { data: usersInactiveData } = useQuery({
    queryKey: ["users-inactive"],
    queryFn: () => usersApi.getAll({ isActive: false, limit: 1 }),
    enabled: !!user,
  })

  const { data: productsData } = useQuery({
    queryKey: ["products-count"],
    queryFn: () => productsApi.getAll({ limit: 1 }),
    enabled: !!user,
  })

  const { data: inventoryStats } = useQuery({
    queryKey: ["inventory-stats"],
    queryFn: () => inventoryApi.getStats(),
    enabled: !!user,
  })

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-gray-600">Loading...</p>
      </div>
    )
  }

  const totalUsers = usersData?.meta?.total || 0
  const activeUsers = usersActiveData?.meta?.total || 0
  const inactiveUsers = usersInactiveData?.meta?.total || 0
  const totalProducts = productsData?.meta?.total || 0
  const inStockItems = inventoryStats?.inStockItems || 0
  const outOfStockItems = inventoryStats?.outOfStockItems || 0

  return (
    <>
      <Navbar filters={[]} />
      <div className="p-6 bg-gray-50 min-h-screen">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">
              Dashboard Overview
            </h1>
            <p className="text-gray-600">
              Welcome back, <span className="font-semibold text-purple-600">{user.email}</span>
            </p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {/* Users Section */}
            <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200 hover:border-purple-300 transition-all">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-gray-900">Users</h2>
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                  <span className="text-2xl">👥</span>
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between items-center pb-3 border-b border-gray-200">
                  <span className="text-gray-600">Total Users</span>
                  <span className="text-2xl font-bold text-gray-900">{totalUsers}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-green-600 font-medium">Active</span>
                  <span className="text-xl font-bold text-green-600">{activeUsers}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-red-600 font-medium">Inactive</span>
                  <span className="text-xl font-bold text-red-600">{inactiveUsers}</span>
                </div>
              </div>
            </div>

            {/* Products Section */}
            <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200 hover:border-purple-300 transition-all">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-gray-900">Products</h2>
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                  <span className="text-2xl">📦</span>
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Total Products</span>
                  <span className="text-2xl font-bold text-gray-900">{totalProducts}</span>
                </div>
              </div>
            </div>

            {/* Inventory Section */}
            <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200 hover:border-purple-300 transition-all">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-gray-900">Inventory</h2>
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                  <span className="text-2xl">📊</span>
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between items-center pb-3 border-b border-gray-200">
                  <span className="text-green-600 font-medium">In Stock</span>
                  <span className="text-xl font-bold text-green-600">{inStockItems}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-red-600 font-medium">Out of Stock</span>
                  <span className="text-xl font-bold text-red-600">{outOfStockItems}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Link
              href="/products"
              className="bg-white rounded-xl shadow-lg p-6 border border-gray-200 hover:border-purple-300 hover:shadow-xl transition-all group"
            >
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-linear-to-br from-purple-400 to-purple-600 rounded-lg flex items-center justify-center text-white text-2xl group-hover:scale-110 transition-transform">
                  📦
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-1">Products</h3>
                  <p className="text-sm text-gray-600">Manage product catalog</p>
                </div>
              </div>
            </Link>

            <Link
              href="/inventory"
              className="bg-white rounded-xl shadow-lg p-6 border border-gray-200 hover:border-purple-300 hover:shadow-xl transition-all group"
            >
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-linear-to-br from-purple-400 to-purple-600 rounded-lg flex items-center justify-center text-white text-2xl group-hover:scale-110 transition-transform">
                  📊
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-1">Inventory</h3>
                  <p className="text-sm text-gray-600">Track stock levels</p>
                </div>
              </div>
            </Link>

            <div className="bg-linear-to-br from-purple-50 to-purple-100 rounded-xl shadow-lg p-6 border border-purple-200">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-white rounded-lg flex items-center justify-center text-purple-600 text-2xl shadow-md">
                  👤
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-1">Your Role</h3>
                  <p className="text-sm font-medium text-purple-700 capitalize">{user.role.replace("_", " ")}</p>
                  <p className="text-xs text-gray-600 mt-1">
                    {user.isActive ? "✓ Active Account" : "⚠ Inactive Account"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
