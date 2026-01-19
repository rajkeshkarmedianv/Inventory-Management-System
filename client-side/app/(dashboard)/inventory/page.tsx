/* eslint-disable react-hooks/set-state-in-effect */
"use client"

import { useEffect, useState } from "react"
import { useQuery } from "@tanstack/react-query"
import Link from "next/link"

/* ================= TYPES ================= */

type InventoryStatus = "in_stock" | "out_of_stock"

interface Product {
  id: number
  name: string
}

interface Inventory {
  id: number
  productId: number
  product: Product
  quantity: number
  status: InventoryStatus
  createdBy: string
  updatedBy?: string | null
  createdAt: string
  updatedAt: string
}

type SortBy =
  | "createdAt"
  | "updatedAt"
  | "quantity"
  | "status"
  | "product.name"

interface Filters {
  search: string
  status: "" | InventoryStatus
  sortBy: SortBy
  sortOrder: "ASC" | "DESC"
  page: number
  limit: number
}

/* ================= API ================= */

const fetchInventory = async ({
  queryKey,
}: {
  queryKey: [string, Filters, string]
}) => {
  const [, filters, token] = queryKey

  const params = new URLSearchParams()

  if (filters.search) params.append("search", filters.search)
  if (filters.status) params.append("status", filters.status)

  params.append("sortBy", filters.sortBy)
  params.append("sortOrder", filters.sortOrder)
  params.append("page", String(filters.page))
  params.append("limit", String(filters.limit))

  const res = await fetch(
    `http://localhost:3000/api/inventory?${params.toString()}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  )

  if (!res.ok) {
    const text = await res.text()
    throw new Error(text || "Failed to fetch inventory")
  }

  const json = await res.json()
  return json.data // { data, meta }
}

/* ================= PAGE ================= */

export default function InventoryPage() {
  const [token, setToken] = useState<string | null>(null)

  const [filters, setFilters] = useState<Filters>({
    search: "",
    status: "",
    sortBy: "createdAt",
    sortOrder: "DESC",
    page: 1,
    limit: 10,
  })

  useEffect(() => {
    setToken(localStorage.getItem("token"))
  }, [])

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["inventory", filters, token as string],
    queryFn: fetchInventory,
    enabled: !!token,
  })

  const inventory: Inventory[] = data?.data ?? []
  const meta = data?.meta

  if (!token) {
    return <p className="p-6">Checking authentication…</p>
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto space-y-6">

        {/* HEADER */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">Inventory</h1>
            <p className="text-gray-500">Track product stock levels</p>
          </div>

          <Link
            href="/inventory/add"
            className="bg-blue-600 text-white px-5 py-2 rounded-lg font-semibold"
          >
            + Add Inventory
          </Link>
        </div>

        {/* FILTER BAR */}
        <div className="bg-white p-4 rounded-xl shadow border flex flex-col md:flex-row gap-4">
          <input
            placeholder="Search by product name"
            className="border px-4 py-2 rounded-lg flex-1"
            value={filters.search}
            onChange={(e) =>
              setFilters({ ...filters, search: e.target.value, page: 1 })
            }
          />

          <select
            className="border px-4 py-2 rounded-lg"
            value={filters.status}
            onChange={(e) =>
              setFilters({
                ...filters,
                status: e.target.value as "" | InventoryStatus,
                page: 1,
              })
            }
          >
            <option value="">All Status</option>
            <option value="in_stock">In Stock</option>
            <option value="out_of_stock">Out of Stock</option>
          </select>

          <select
            className="border px-4 py-2 rounded-lg"
            value={filters.sortBy}
            onChange={(e) =>
              setFilters({
                ...filters,
                sortBy: e.target.value as SortBy,
                page: 1,
              })
            }
          >
            <option value="createdAt">Created At</option>
            <option value="updatedAt">Updated At</option>
            <option value="quantity">Quantity</option>
            <option value="status">Status</option>
            <option value="product.name">Product Name</option>
          </select>

          <select
            className="border px-4 py-2 rounded-lg"
            value={filters.sortOrder}
            onChange={(e) =>
              setFilters({
                ...filters,
                sortOrder: e.target.value as "ASC" | "DESC",
                page: 1,
              })
            }
          >
            <option value="DESC">DESC</option>
            <option value="ASC">ASC</option>
          </select>
        </div>

        {/* STATES */}
        {isLoading && <p>Loading inventory…</p>}
        {isError && <p className="text-red-600">{(error as Error).message}</p>}

        {/* TABLE */}
        {!isLoading && inventory.length > 0 && (
          <div className="bg-white rounded-xl shadow border overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-100 text-xs uppercase text-gray-600">
                <tr>
                  <th className="px-4 py-3 text-left">Product</th>
                  <th className="px-4 py-3 text-left">Quantity</th>
                  <th className="px-4 py-3 text-left">Status</th>
                  <th className="px-4 py-3 text-left">Created By</th>
                  <th className="px-4 py-3 text-left">Updated By</th>
                  <th className="px-4 py-3 text-left">Created At</th>
                  <th className="px-4 py-3 text-left">Updated At</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>

              <tbody>
                {inventory.map((i) => (
                  <tr key={i.id} className="border-t hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium">
                      {i.product?.name}
                    </td>
                    <td className="px-4 py-3">{i.quantity}</td>
                    <td className="px-4 py-3">
                      {i.status === "in_stock" ? (
                        <span className="text-green-600 font-semibold">
                          In Stock
                        </span>
                      ) : (
                        <span className="text-red-600 font-semibold">
                          Out of Stock
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">{i.createdBy}</td>
                    <td className="px-4 py-3">{i.updatedBy || "-"}</td>
                    <td className="px-4 py-3 text-gray-500">
                      {new Date(i.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-gray-500">
                      {new Date(i.updatedAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/inventory/${i.id}/edit`}
                        className="text-blue-600 hover:underline"
                      >
                        Edit
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!isLoading && inventory.length === 0 && (
          <p className="text-center text-gray-500">
            No inventory records found
          </p>
        )}

        {/* PAGINATION */}
        {meta && (
          <div className="flex justify-between items-center">
            <p className="text-sm text-gray-600">
              Page {meta.page} of {meta.totalPages}
            </p>

            <div className="flex gap-2">
              <button
                disabled={!meta.hasPreviousPage}
                onClick={() =>
                  setFilters({ ...filters, page: filters.page - 1 })
                }
                className="px-3 py-1 border rounded disabled:opacity-50"
              >
                Previous
              </button>

              <button
                disabled={!meta.hasNextPage}
                onClick={() =>
                  setFilters({ ...filters, page: filters.page + 1 })
                }
                className="px-3 py-1 border rounded disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
