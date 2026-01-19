"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"

export default function AddUserPage() {
  const router = useRouter()

  const [form, setForm] = useState({
    email: "",
    password: "",
    role: "user",
  })

  const handleSubmit = async () => {
    const token = localStorage.getItem("token")

    const res = await fetch(
      "http://localhost:3000/api/users",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      }
    )

    if (!res.ok) {
      alert("Create failed")
      return
    }

    router.push("/users")
  }

  return (
    <div className="p-6 max-w-lg mx-auto bg-white rounded shadow">
      <h1 className="text-xl font-bold mb-4">
        Create User
      </h1>

      <input
        placeholder="Email"
        className="border p-2 w-full mb-3"
        value={form.email}
        onChange={(e) =>
          setForm({ ...form, email: e.target.value })
        }
      />

      <input
        type="password"
        placeholder="Password"
        className="border p-2 w-full mb-3"
        value={form.password}
        onChange={(e) =>
          setForm({ ...form, password: e.target.value })
        }
      />

      <select
        className="border p-2 w-full mb-4"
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

      <button
        onClick={handleSubmit}
        className="bg-blue-600 text-white px-4 py-2 rounded"
      >
        Create
      </button>
    </div>
  )
}
