"use client"

import { useState } from "react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import Link from "next/link"
import { useAuth } from "@/app/context/AuthContext"
import { productsApi } from "@/lib/api"
import Navbar from "@/app/components/Navbar"
import RoleGuard from "@/app/components/RoleGuard"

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

interface Filters {
  search: string
  sortBy: string
  sortOrder: "ASC" | "DESC"
  page: number
  limit: number
}

export default function ProductsPage() {
  const { user, hasPermission } = useAuth()
  const queryClient = useQueryClient()

  const [filters, setFilters] = useState<Filters>({
    search: "",
    sortBy: "createdAt",
    sortOrder: "DESC",
    page: 1,
    limit: 10,
  })

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["products", filters],
    queryFn: () => productsApi.getAll(filters),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: number) => productsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] })
    },
  })

  const products: Product[] = data?.data ?? []
  const meta = data?.meta

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-gray-600">Loading...</p>
      </div>
    )
  }

  const canCreate = hasPermission("create", "products")
  const canUpdate = hasPermission("update", "products")
  const canDelete = hasPermission("delete", "products")

  return (
    <>
      <Navbar filters={[]} />

      <div className="p-6 bg-gray-50 min-h-screen">
        <div className="max-w-7xl mx-auto">

          {/* Header */}
          <div className="mb-6 flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Products Management
              </h1>
              <p className="text-gray-600">
                Manage your product catalog
              </p>
            </div>

            <RoleGuard allowedRoles={["super_admin", "admin"]}>
              {canCreate && (
                <Link
                  href="/products/add"
                  className="px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-semibold shadow-lg hover:shadow-xl transition-all duration-200"
                >
                  + Add Product
                </Link>
              )}
            </RoleGuard>
          </div>

          {/* Filters */}
          <div className="bg-white rounded-lg shadow-md p-4 mb-6 border border-gray-200">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <input
                type="text"
                placeholder="Search products..."
                value={filters.search}
                onChange={(e) =>
                  setFilters({ ...filters, search: e.target.value, page: 1 })
                }
                className="px-4 py-2 border border-gray-300 rounded-lg bg-white text-gray-900
                  focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent transition-all"
              />

              <select
                value={filters.sortBy}
                onChange={(e) =>
                  setFilters({ ...filters, sortBy: e.target.value, page: 1 })
                }
                className="px-4 py-2 border border-gray-300 rounded-lg bg-white text-gray-900
                  focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent"
              >
                <option value="createdAt">Created Date</option>
                <option value="updatedAt">Updated Date</option>
                <option value="price">Price</option>
                <option value="name">Name</option>
              </select>

              <select
                value={filters.sortOrder}
                onChange={(e) =>
                  setFilters({
                    ...filters,
                    sortOrder: e.target.value as "ASC" | "DESC",
                    page: 1,
                  })
                }
                className="px-4 py-2 border border-gray-300 rounded-lg bg-white text-gray-900
                  focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent"
              >
                <option value="DESC">Descending</option>
                <option value="ASC">Ascending</option>
              </select>
            </div>
          </div>

          {/* Loading */}
          {isLoading && (
            <div className="text-center py-12 bg-white rounded-lg shadow-md border border-gray-200">
              <p className="text-gray-600">Loading products...</p>
            </div>
          )}

          {/* Error */}
          {isError && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-red-600">
                {(error as Error)?.message || "Failed to load products"}
              </p>
            </div>
          )}

          {/* Table */}
          {!isLoading && products.length > 0 && (
            <div className="bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-purple-50 border-b border-purple-100">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">
                        Name
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">
                        Price
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">
                        Description
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">
                        Created By
                      </th>
                      <th className="px-6 py-4 text-right text-xs font-semibold text-gray-700 uppercase">
                        Actions
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-200">
                    {products.map((product) => (
                      <tr
                        key={product.id}
                        className="hover:bg-purple-50/50 transition-colors"
                      >
                        <td className="px-6 py-4 text-sm font-medium text-gray-900">
                          {product.name}
                        </td>

                        <td className="px-6 py-4 text-sm text-gray-900 font-semibold">
                          ₹{Number(product.price).toLocaleString()}
                        </td>

                        <td className="px-6 py-4 text-sm text-gray-600 max-w-xs truncate">
                          {product.description || "-"}
                        </td>

                        <td className="px-6 py-4 text-sm text-gray-600">
                          {product.createdBy}
                        </td>

                        <td className="px-6 py-4 text-right text-sm font-medium">
                          <div className="flex justify-end gap-2">
                            {canUpdate && (
                              <Link
                                href={`/products/${product.id}/edit`}
                                className="px-3 py-1 text-purple-600 hover:text-purple-800
                                  bg-purple-50 hover:bg-purple-100 rounded-lg transition-colors"
                              >
                                Edit
                              </Link>
                            )}

                            {canDelete && (
                              <button
                                onClick={() => {
                                  if (
                                    confirm(
                                      "Are you sure you want to delete this product?"
                                    )
                                  ) {
                                    deleteMutation.mutate(product.id)
                                  }
                                }}
                                className="px-3 py-1 text-red-600 hover:text-red-800
                                  bg-red-50 hover:bg-red-100 rounded-lg transition-colors"
                              >
                                Delete
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {meta && (
                <div className="px-6 py-4 bg-purple-50 border-t border-purple-100 flex items-center justify-between">
                  <div className="text-sm text-gray-700">
                    Showing {meta.page} to {meta.totalPages} of {meta.total} results
                  </div>

                  <div className="flex gap-2">
                    <button
                      disabled={!meta.hasPreviousPage}
                      onClick={() =>
                        setFilters({ ...filters, page: filters.page - 1 })
                      }
                      className="px-4 py-2 text-sm font-medium text-gray-700
                        bg-white border border-gray-300 rounded-lg hover:bg-purple-50
                        disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      Previous
                    </button>

                    <button
                      disabled={!meta.hasNextPage}
                      onClick={() =>
                        setFilters({ ...filters, page: filters.page + 1 })
                      }
                      className="px-4 py-2 text-sm font-medium text-gray-700
                        bg-white border border-gray-300 rounded-lg hover:bg-purple-50
                        disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Empty */}
          {!isLoading && products.length === 0 && (
            <div className="bg-white rounded-lg shadow-md border border-gray-200 p-12 text-center">
              <p className="text-gray-600">No products found</p>
            </div>
          )}
        </div>
      </div>
    </>
  )
}
