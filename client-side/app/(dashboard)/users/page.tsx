/* eslint-disable react-hooks/set-state-in-effect */
"use client"

import { useEffect, useState } from "react"
import { useQuery } from "@tanstack/react-query"
import Link from "next/link"
//import Navbar from "@/app/components/Navbar"

/* ================= TYPES ================= */

type UserRole =
  | "super_admin"
  | "admin"
  | "manager"
  | "staff"
  | "user"

interface User {
  id: number
  email: string
  role: UserRole
  isActive: boolean
  createdBy?: string | null
  updatedBy?: string | null
  createdAt: string
  updatedAt: string
}

interface Filters {
  search: string
  role: string
  isActive: "" | "true" | "false"
  page: number
  limit: number
}

/* ================= API ================= */

const fetchUsers = async ({
  queryKey,
}: {
  queryKey: [string, Filters, string]
}) => {
  const [, filters, token] = queryKey

  const params = new URLSearchParams()

  if (filters.search) params.append("search", filters.search)
  if (filters.role) params.append("role", filters.role)

  // ✅ FIX: convert string → boolean
  if (filters.isActive !== "") {
    params.append(
      "isActive",
      filters.isActive === "true" ? "true" : "false"
    )
  }

  params.append("page", String(filters.page))
  params.append("limit", String(filters.limit))

  const res = await fetch(
    `http://localhost:3000/api/users?${params.toString()}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  )

  if (!res.ok) {
    const text = await res.text()
    throw new Error(text || "Failed to fetch users")
  }

  const json = await res.json()
  return json.data
}


/* ================= PAGE ================= */

export default function UsersPage() {
  const [token, setToken] = useState<string | null>(null)

  const [filters, setFilters] = useState<Filters>({
    search: "",
    role: "",
    isActive: "",
    page: 1,
    limit: 10,
  })

  /* ✅ token client-side pe hi lo */
  useEffect(() => {
    const t = localStorage.getItem("token")
    setToken(t)
  }, [])

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["users", filters, token as string],
    queryFn: fetchUsers,
    enabled: !!token, // 🔥 IMPORTANT
  })

  const users: User[] = data?.data ?? []
  const meta = data?.meta

  if (!token) {
    return <p className="p-6">Checking authentication…</p>
  }

  return (
    <>
      {/* SAME AS PRODUCTS */}
      {/* <Navbar filters={[]} /> */}

      <div className="p-6 bg-gray-50 min-h-screen">
        <div className="max-w-7xl mx-auto space-y-6">

          {/* HEADER */}
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold">Users</h1>
              <p className="text-gray-500">
                Manage users and roles
              </p>
            </div>

            <Link
              href="/users/add"
              className="bg-blue-600 text-white px-5 py-2 rounded-lg font-semibold"
            >
              + Add User
            </Link>
          </div>

          {/* FILTER BAR */}
          <div className="bg-white p-4 rounded-xl shadow border grid grid-cols-1 md:grid-cols-4 gap-4">
            <input
              placeholder="Search by email"
              className="border px-4 py-2 rounded-lg"
              value={filters.search}
              onChange={(e) =>
                setFilters({ ...filters, search: e.target.value, page: 1 })
              }
            />

            <select
              className="border px-4 py-2 rounded-lg"
              value={filters.role}
              onChange={(e) =>
                setFilters({ ...filters, role: e.target.value, page: 1 })
              }
            >
              <option value="">All Roles</option>
              <option value="super_admin">Super Admin</option>
              <option value="admin">Admin</option>
              <option value="manager">Manager</option>
              <option value="staff">Staff</option>
              <option value="user">User</option>
            </select>

            <select
              className="border px-4 py-2 rounded-lg"
              value={filters.isActive}
              onChange={(e) =>
                setFilters({
                  ...filters,
                  isActive: e.target.value as "" | "true" | "false",
                  page: 1,
                })
              }
            >
              <option value="">All Status</option>
              <option value="true">Active</option>
              <option value="false">Inactive</option>
            </select>
          </div>

          {/* STATES */}
          {isLoading && <p>Loading users…</p>}
          {isError && (
            <p className="text-red-600">
              {(error as Error).message}
            </p>
          )}

          {/* TABLE */}
          {!isLoading && users.length > 0 && (
            <div className="bg-white rounded-xl shadow border overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-100 text-xs uppercase text-gray-600">
                  <tr>
                    <th className="px-4 py-3 text-left">Email</th>
                    <th className="px-4 py-3 text-left">Role</th>
                    <th className="px-4 py-3 text-left">Status</th>
                    <th className="px-4 py-3 text-left">Created By</th>
                    <th className="px-4 py-3 text-left">Updated By</th>
                    <th className="px-4 py-3 text-left">Created At</th>
                    <th className="px-4 py-3 text-left">Updated At</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {users.map((u) => (
                    <tr key={u.id} className="border-t hover:bg-gray-50">
                      <td className="px-4 py-3">{u.email}</td>
                      <td className="px-4 py-3 capitalize">{u.role}</td>
                      <td className="px-4 py-3">
                        {u.isActive ? (
                          <span className="text-green-600">Active</span>
                        ) : (
                          <span className="text-red-600">Inactive</span>
                        )}
                      </td>
                      <td className="px-4 py-3">{u.createdBy || "-"}</td>
                      <td className="px-4 py-3">{u.updatedBy || "-"}</td>
                      <td className="px-4 py-3 text-gray-500">
                        {new Date(u.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3 text-gray-500">
                        {new Date(u.updatedAt).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Link
                          href={`/users/${u.id}/edit`}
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

          {!isLoading && users.length === 0 && (
            <p className="text-center text-gray-500">
              No users found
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
    </>
  )
}
