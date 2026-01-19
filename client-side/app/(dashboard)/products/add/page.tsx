"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"

/* ================= TYPES ================= */

interface CreateProductPayload {
  name: string
  price: number
  description?: string
}

/* ================= API ================= */

const createProduct = async (payload: CreateProductPayload) => {
  const token = localStorage.getItem("token")

  const res = await fetch("http://localhost:3000/api/products", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  })

  if (!res.ok) {
    const text = await res.text()
    throw new Error(text || "Failed to create product")
  }

  return res.json()
}

/* ================= PAGE ================= */

export default function AddProductPage() {
  const router = useRouter()

  const [form, setForm] = useState<CreateProductPayload>({
    name: "",
    price: 0,
    description: "",
  })

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async () => {
    try {
      setLoading(true)
      setError(null)

      await createProduct(form)

      router.push("/products")
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-xl mx-auto bg-white rounded shadow p-6">

        <h1 className="text-2xl font-bold mb-6">
          Add Product
        </h1>

        {/* NAME */}
        <div className="mb-4">
          <label className="block mb-1 font-medium">
            Product Name
          </label>
          <input
            className="w-full border px-3 py-2 rounded"
            value={form.name}
            onChange={(e) =>
              setForm({ ...form, name: e.target.value })
            }
          />
        </div>

        {/* PRICE */}
        <div className="mb-4">
          <label className="block mb-1 font-medium">
            Price
          </label>
          <input
            type="number"
            className="w-full border px-3 py-2 rounded"
            value={form.price}
            onChange={(e) =>
              setForm({
                ...form,
                price: Number(e.target.value),
              })
            }
          />
        </div>

        {/* DESCRIPTION */}
        <div className="mb-6">
          <label className="block mb-1 font-medium">
            Description
          </label>
          <textarea
            className="w-full border px-3 py-2 rounded"
            rows={4}
            value={form.description}
            onChange={(e) =>
              setForm({
                ...form,
                description: e.target.value,
              })
            }
          />
        </div>

        {/* ERROR */}
        {error && (
          <p className="text-red-600 mb-4">{error}</p>
        )}

        {/* ACTIONS */}
        <div className="flex gap-4">
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="bg-blue-600 text-white px-4 py-2 rounded"
          >
            {loading ? "Saving…" : "Add Product"}
          </button>

          <button
            onClick={() => router.back()}
            className="border px-4 py-2 rounded"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  )
}
