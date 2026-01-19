/* eslint-disable react-hooks/set-state-in-effect */
"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useQuery, useMutation } from "@tanstack/react-query"

/* ================= TYPES ================= */

interface Product {
  id: number
  name: string
}

/* ================= API ================= */

/* 🔹 Fetch products (for dropdown) */
const fetchProducts = async (token: string): Promise<Product[]> => {
  const res = await fetch(
    "http://localhost:3000/api/products",
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  )

  if (!res.ok) {
    throw new Error("Failed to fetch products")
  }

  const json = await res.json()
  return json.data.data // products list
}

/* 🔹 Create inventory */
const createInventory = async ({
  productId,
  quantity,
  token,
}: {
  productId: number
  quantity: number
  token: string
}) => {
  const res = await fetch(
    "http://localhost:3000/api/inventory",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ productId, quantity }),
    }
  )

  if (!res.ok) {
    const text = await res.text()
    throw new Error(text || "Failed to create inventory")
  }

  return res.json()
}

/* ================= PAGE ================= */

export default function AddInventoryPage() {
  const router = useRouter()

  const [token, setToken] = useState<string | null>(null)
  const [productId, setProductId] = useState<number | "">("")
  const [quantity, setQuantity] = useState<number>(0)

  /* 🔐 token client-side */
  useEffect(() => {
    const t = localStorage.getItem("token")
    setToken(t)
  }, [])

  /* 📦 products list */
  const {
    data: products,
    isLoading: productsLoading,
  } = useQuery({
    queryKey: ["products"],
    queryFn: () => fetchProducts(token as string),
    enabled: !!token,
  })

  /* ➕ create inventory */
  const createMutation = useMutation({
    mutationFn: () =>
      createInventory({
        productId: Number(productId),
        quantity,
        token: token as string,
      }),
    onSuccess: () => {
      alert("Inventory created successfully")
      router.push("/inventory")
    },
  })

  if (!token) {
    return <p className="p-6">Checking authentication…</p>
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-xl mx-auto bg-white rounded-xl shadow border p-6">

        <h1 className="text-2xl font-bold mb-6">
          Add Inventory
        </h1>

        {/* PRODUCT */}
        <div className="mb-4">
          <label className="block text-sm font-medium mb-1">
            Product
          </label>

          {productsLoading ? (
            <p className="text-sm text-gray-500">
              Loading products…
            </p>
          ) : (
            <select
              value={productId}
              onChange={(e) =>
                setProductId(Number(e.target.value))
              }
              className="w-full px-4 py-2 border rounded focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select product</option>
              {products?.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          )}
        </div>

        {/* QUANTITY */}
        <div className="mb-4">
          <label className="block text-sm font-medium mb-1">
            Quantity
          </label>
          <input
            type="number"
            min={0}
            value={quantity}
            onChange={(e) =>
              setQuantity(Number(e.target.value))
            }
            className="w-full px-4 py-2 border rounded focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* STATUS (PREVIEW) */}
        <div className="mb-6">
          <label className="block text-sm font-medium mb-1">
            Status (Auto)
          </label>
          <input
            disabled
            value={quantity > 0 ? "IN STOCK" : "OUT OF STOCK"}
            className="w-full px-4 py-2 border rounded bg-gray-100"
          />
        </div>

        {/* ACTIONS */}
        <div className="flex justify-end gap-3">
          <button
            onClick={() => router.back()}
            className="px-4 py-2 border rounded"
          >
            Cancel
          </button>

          <button
            disabled={
              createMutation.isPending ||
              !productId
            }
            onClick={() => createMutation.mutate()}
            className="px-4 py-2 bg-blue-600 text-white rounded disabled:opacity-50"
          >
            {createMutation.isPending
              ? "Saving…"
              : "Create Inventory"}
          </button>
        </div>

      </div>
    </div>
  )
}
