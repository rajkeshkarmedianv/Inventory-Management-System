/* eslint-disable react-hooks/set-state-in-effect */
"use client"

import { useParams, useRouter } from "next/navigation"
import { useQuery, useMutation } from "@tanstack/react-query"
import { useState, useEffect } from "react"

export default function EditUserPage() {
  const { id } = useParams()
  const router = useRouter()

  const [form, setForm] = useState({
    role: "",
    isActive: true,
  })

  const fetchUser = async () => {
    const token = localStorage.getItem("token")

    const res = await fetch(
      `http://localhost:3000/api/users/${id}`,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    )

    const json = await res.json()
    return json.data
  }

  const { data } = useQuery({
    queryKey: ["user", id],
    queryFn: fetchUser,
    enabled: !!id,
  })

  useEffect(() => {
    if (data) {
      setForm({
        role: data.role,
        isActive: data.isActive,
      })
    }
  }, [data])

  const mutation = useMutation({
    mutationFn: async () => {
      const token = localStorage.getItem("token")

      await fetch(
        `http://localhost:3000/api/users/${id}`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(form),
        }
      )
    },
    onSuccess: () => router.push("/users"),
  })

  return (
    <div className="p-6 max-w-lg mx-auto bg-white rounded shadow">
      <h1 className="text-xl font-bold mb-4">
        Edit User
      </h1>

      <select
        className="border p-2 w-full mb-3"
        value={form.role}
        onChange={(e) =>
          setForm({ ...form, role: e.target.value })
        }
      >
        <option value="user">User</option>
        <option value="staff">Staff</option>
        <option value="manager">Manager</option>
        <option value="admin">Admin</option>
      </select>

      <label className="flex items-center gap-2 mb-4">
        <input
          type="checkbox"
          checked={form.isActive}
          onChange={(e) =>
            setForm({
              ...form,
              isActive: e.target.checked,
            })
          }
        />
        Active
      </label>

      <button
        onClick={() => mutation.mutate()}
        className="bg-blue-600 text-white px-4 py-2 rounded"
      >
        Update
      </button>
    </div>
  )
}
