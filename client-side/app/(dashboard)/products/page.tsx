/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react-hooks/set-state-in-effect */
"use client"

import { useEffect, useState } from "react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { jwtDecode } from "jwt-decode"
import Link from "next/link"

/* ================= TYPES ================= */

type Role = "user" | "staff" | "manager" | "admin" | "super_admin"

interface TokenPayload {
  role: Role
}

interface Product {
  id: number
  name: string
  price: string
  description?: string
  createdBy: string
  updatedBy?: string | null
  createdAt: string
  updatedAt: string
}

/**
 * IMPORTANT:
 * sortBy values MUST MATCH backend enum VALUES
 * (not enum keys)
 */
type SortBy =
  | "id"
  | "name"
  | "price"
  | "createdAt"
  | "updatedAt"

interface Filters {
  search: string
  minPrice?: number
  maxPrice?: number
  sortBy: SortBy
  sortOrder: "ASC" | "DESC"
  page: number
  limit: number
}

/* ================= AUTH ================= */

const getRoleFromToken = (): Role | null => {
  if (typeof window === "undefined") return null

  const token = localStorage.getItem("token")
  if (!token) return null

  try {
    const decoded = jwtDecode<TokenPayload>(token)
    return decoded.role
  } catch {
    return null
  }
}

/* ================= RBAC ================= */

const canEdit = (role: Role | null) =>
  role === "manager" || role === "admin" || role === "super_admin"

const canDelete = (role: Role | null) =>
  role === "admin" || role === "super_admin"

/* ================= API ================= */

const fetchProducts = async (filters: Filters) => {
  const params = new URLSearchParams()

  if (filters.search) params.append("search", filters.search)
  if (filters.minPrice !== undefined)
    params.append("minPrice", String(filters.minPrice))
  if (filters.maxPrice !== undefined)
    params.append("maxPrice", String(filters.maxPrice))

  params.append("sortBy", filters.sortBy)       // ENUM VALUE
  params.append("sortOrder", filters.sortOrder) // ASC | DESC
  params.append("page", String(filters.page))
  params.append("limit", String(filters.limit))

  const token = localStorage.getItem("token")

  const res = await fetch(
    `http://localhost:3000/api/products?${params.toString()}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  )

  if (!res.ok) {
    const text = await res.text()
    throw new Error(text || "Failed to fetch products")
  }

  const json = await res.json()

  /**
   * Backend response:
   * {
   *   success: true,
   *   data: {
   *     data: Product[],
   *     meta: {...}
   *   }
   * }
   */
  return json.data
}

const deleteProduct = async (id: number) => {
  const token = localStorage.getItem("token")

  const res = await fetch(
    `http://localhost:3000/api/products/${id}`,
    {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  )

  if (!res.ok) {
    throw new Error("Delete failed")
  }
}

/* ================= PAGE ================= */

export default function ProductsPage() {
  const queryClient = useQueryClient()

  const [role, setRole] = useState<Role | null>(null)

  const [filters, setFilters] = useState<Filters>({
    search: "",
    minPrice: undefined,
    maxPrice: undefined,
    sortBy: "createdAt",   // DEFAULT (VALID ENUM VALUE)
    sortOrder: "DESC",
    page: 1,
    limit: 10,
  })

  useEffect(() => {
    setRole(getRoleFromToken())
  }, [])

  const { data, isLoading, isError, error } = useQuery({
    queryKey: [
      "products",
      filters.search,
      filters.minPrice,
      filters.maxPrice,
      filters.sortBy,
      filters.sortOrder,
      filters.page,
      filters.limit,
    ],
    queryFn: () => fetchProducts(filters),
  })

  const products: Product[] = data?.data ?? []
  const meta = data?.meta

  const deleteMutation = useMutation({
    mutationFn: deleteProduct,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["products"] }),
  })

  if (!role) {
    return <p className="p-6">Checking authentication…</p>
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">

        {/* HEADER */}
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold">Products</h1>

          {(role === "admin" || role === "super_admin") && (
            <Link
              href="/products/add"
              className="bg-blue-600 text-white px-4 py-2 rounded"
            >
              + Add Product
            </Link>
          )}
        </div>

        {/* FILTERS */}
       {/* FILTER BAR */}
<div className="mb-6 bg-white rounded-xl shadow-sm border p-4">
  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">

    {/* LEFT: SEARCH */}
    <div className="flex-1">
      <label className="block text-xs font-semibold text-gray-500 mb-1">
        Search Product
      </label>
      <input
        type="text"
        placeholder="Search by product name…"
        value={filters.search}
        onChange={(e) =>
          setFilters({
            ...filters,
            search: e.target.value,
            page: 1,
          })
        }
        className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
      />
    </div>

    {/* RIGHT: SORT */}
    <div className="flex gap-4">

      {/* SORT BY */}
      <div>
        <label className="block text-xs font-semibold text-gray-500 mb-1">
          Sort By
        </label>
        <select
          value={filters.sortBy}
          onChange={(e) =>
            setFilters({
              ...filters,
              sortBy: e.target.value as
                | "createdAt"
                | "updatedAt"
                | "price"
                | "name",
              page: 1,
            })
          }
          className="px-3 py-2 border rounded-lg bg-white focus:ring-2 focus:ring-blue-500"
        >
          <option value="createdAt">Created Date</option>
          <option value="updatedAt">Updated Date</option>
          <option value="price">Price</option>
          <option value="name">Name</option>
        </select>
      </div>

      {/* ORDER */}
      <div>
        <label className="block text-xs font-semibold text-gray-500 mb-1">
          Order
        </label>
        <select
          value={filters.sortOrder}
          onChange={(e) =>
            setFilters({
              ...filters,
              sortOrder: e.target.value as "ASC" | "DESC",
              page: 1,
            })
          }
          className="px-3 py-2 border rounded-lg bg-white focus:ring-2 focus:ring-blue-500"
        >
          <option value="DESC">Descending</option>
          <option value="ASC">Ascending</option>
        </select>
      </div>

    </div>
  </div>
</div>


        {/* STATES */}
        {isLoading && <p>Loading products…</p>}
        {isError && (
          <p className="text-red-600">
            {(error as Error).message}
          </p>
        )}

        {/* TABLE */}
        {!isLoading && products.length > 0 && (
        <div className="bg-white rounded-xl shadow border overflow-hidden">
  <table className="w-full text-sm">
    <thead className="bg-gray-100 text-gray-600 uppercase text-xs">
      <tr>
        <th className="px-4 py-3 text-left">ID</th>
        <th className="px-4 py-3 text-left">Name</th>
        <th className="px-4 py-3 text-left">Price</th>
        <th className="px-4 py-3 text-left">Description</th>
        <th className="px-4 py-3 text-left">Created By</th>
        <th className="px-4 py-3 text-left">Updated By</th>
        <th className="px-4 py-3 text-left">Created At</th>
        <th className="px-4 py-3 text-left">Updated At</th>
        <th className="px-4 py-3 text-right">Actions</th>
      </tr>
    </thead>

    <tbody>
      {products.map((p) => (
        <tr
          key={p.id}
          className="border-t hover:bg-gray-50 transition"
        >
          <td className="px-4 py-3">{p.id}</td>

          <td className="px-4 py-3 font-medium">
            {p.name}
          </td>

          <td className="px-4 py-3">
            ₹{Number(p.price).toLocaleString()}
          </td>

          <td className="px-4 py-3 max-w-xs truncate text-gray-600">
            {p.description || "-"}
          </td>

          <td className="px-4 py-3">
            {p.createdBy}
          </td>

          <td className="px-4 py-3">
            {p.updatedBy || "-"}
          </td>

          <td className="px-4 py-3 text-gray-500">
            {new Date(p.createdAt).toLocaleDateString()}
          </td>

          <td className="px-4 py-3 text-gray-500">
            {new Date(p.updatedAt).toLocaleDateString()}
          </td>

          <td className="px-4 py-3 text-right">
            <div className="flex justify-end gap-3">
              <Link
                href={`/products/${p.id}/edit`}
                className="text-blue-600 hover:underline"
              >
                Edit
              </Link>

              <button
                onClick={() => deleteMutation.mutate(p.id)}
                className="text-red-600 hover:underline"
              >
                Delete
              </button>
            </div>
          </td>
        </tr>
      ))}
    </tbody>
  </table>
</div>


        )}

        {!isLoading && products.length === 0 && (
          <p className="text-center text-gray-500">
            No products found
          </p>
        )}

        {/* PAGINATION */}
        {meta && (
          <div className="flex justify-between items-center mt-4">
            <p className="text-sm text-gray-600">
              Page {meta.page} of {meta.totalPages}
            </p>

            <div className="flex gap-2">
              <button
                disabled={!meta.hasPreviousPage}
                onClick={() =>
                  setFilters({
                    ...filters,
                    page: filters.page - 1,
                  })
                }
                className="px-3 py-1 border rounded disabled:opacity-50"
              >
                Prev
              </button>

              <button
                disabled={!meta.hasNextPage}
                onClick={() =>
                  setFilters({
                    ...filters,
                    page: filters.page + 1,
                  })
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
