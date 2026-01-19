/* eslint-disable react-hooks/set-state-in-effect */
"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { useQuery, useMutation } from "@tanstack/react-query"

/* ================= TYPES ================= */

interface Product {
  id: number
  name: string
  price: number
  description?: string
}

interface UpdateProductPayload {
  name?: string
  price?: number
  description?: string
}

/* ================= API ================= */

const fetchProductById = async (id: string): Promise<Product> => {
  const token = localStorage.getItem("token")

  const res = await fetch(
    `http://localhost:3000/api/products/${id}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  )

  if (!res.ok) {
    throw new Error("Failed to fetch product")
  }

  const json = await res.json()
  return json.data
}

const updateProduct = async ({
  id,
  payload,
}: {
  id: string
  payload: UpdateProductPayload
}) => {
  const token = localStorage.getItem("token")

  const res = await fetch(
    `http://localhost:3000/api/products/${id}`,
    {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    }
  )

  if (!res.ok) {
    throw new Error("Update failed")
  }

  return res.json()
}

/* ================= PAGE ================= */

export default function EditProductPage() {
  const router = useRouter()
  const params = useParams()
  const id = params.id as string

  const [form, setForm] = useState<UpdateProductPayload>({
    name: "",
    price: undefined,
    description: "",
  })

  const {
    data,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["product", id],
    queryFn: () => fetchProductById(id),
    enabled: !!id, // 🔥 FIX
  })

  useEffect(() => {
    if (data) {
      setForm({
        name: data.name,
        price: data.price,
        description: data.description ?? "",
      })
    }
  }, [data])

  const mutation = useMutation({
    mutationFn: updateProduct,
    onSuccess: () => {
      router.push("/products")
    },
  })

  /* ================= RENDER ================= */

  if (!id) {
    return <p className="p-6">Invalid product ID</p>
  }

  if (isLoading) {
    return <p className="p-6">Loading product…</p>
  }

  if (isError) {
    return (
      <p className="p-6 text-red-600">
        {(error as Error).message}
      </p>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-xl mx-auto bg-white rounded shadow p-6">

        <h1 className="text-2xl font-bold mb-6">
          Edit Product
        </h1>

        <div className="mb-4">
          <label className="block mb-1">Name</label>
          <input
            className="w-full border px-3 py-2 rounded"
            value={form.name}
            onChange={(e) =>
              setForm({ ...form, name: e.target.value })
            }
          />
        </div>

        <div className="mb-4">
          <label className="block mb-1">Price</label>
          <input
            type="number"
            className="w-full border px-3 py-2 rounded"
            value={form.price ?? ""}
            onChange={(e) =>
              setForm({
                ...form,
                price: e.target.value
                  ? Number(e.target.value)
                  : undefined,
              })
            }
          />
        </div>

        <div className="mb-6">
          <label className="block mb-1">Description</label>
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

        <button
          onClick={() =>
            mutation.mutate({ id, payload: form })
          }
          disabled={mutation.isPending}
          className="bg-blue-600 text-white px-4 py-2 rounded"
        >
          {mutation.isPending ? "Updating…" : "Update"}
        </button>
      </div>
    </div>
  )
}
