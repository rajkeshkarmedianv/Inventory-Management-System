/* eslint-disable react-hooks/set-state-in-effect */
"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { useQuery, useMutation } from "@tanstack/react-query"

/* ================= TYPES ================= */

interface Product {
  id: number
  name: string
}

type InventoryStatus = "in_stock" | "out_of_stock"

interface Inventory {
  id: number
  productId: number
  quantity: number
  status: InventoryStatus
  product: Product
  createdBy: string
  updatedBy?: string | null
  createdAt: string
  updatedAt: string
}

interface UpdateInventoryPayload {
  quantity: number
}

/* ================= API ================= */

const fetchInventoryById = async (id: string, token: string) => {
  const res = await fetch(
    `http://localhost:3000/api/inventory/${id}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  )

  if (!res.ok) {
    throw new Error("Failed to fetch inventory")
  }

  const json = await res.json()
  return json.data
}

const updateInventory = async ({
  id,
  payload,
  token,
}: {
  id: string
  payload: UpdateInventoryPayload
  token: string
}) => {
  const res = await fetch(
    `http://localhost:3000/api/inventory/${id}`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    }
  )

  if (!res.ok) {
    const text = await res.text()
    throw new Error(text || "Update failed")
  }

  return res.json()
}

/* ================= PAGE ================= */

export default function EditInventoryPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()

  const [token, setToken] = useState<string | null>(null)
  const [quantity, setQuantity] = useState<number>(0)

  /* 🔐 get token client-side */
  useEffect(() => {
    const t = localStorage.getItem("token")
    setToken(t)
  }, [])

  /* 📦 FETCH INVENTORY */
  const {
    data: inventory,
    isLoading,
    isError,
    error,
  } = useQuery<Inventory>({
    queryKey: ["inventory", id],
    queryFn: () => fetchInventoryById(id, token as string),
    enabled: !!token,
  })

  /* 🧠 set form state */
  useEffect(() => {
    if (inventory) {
      setQuantity(inventory.quantity)
    }
  }, [inventory])

  /* ✏️ UPDATE MUTATION */
  const updateMutation = useMutation({
    mutationFn: (payload: UpdateInventoryPayload) =>
      updateInventory({
        id,
        payload,
        token: token as string,
      }),
    onSuccess: () => {
      alert("Inventory updated successfully")
      router.push("/inventory")
    },
  })

  if (!token) {
    return <p className="p-6">Checking authentication…</p>
  }

  if (isLoading) {
    return <p className="p-6">Loading inventory…</p>
  }

  if (isError) {
    return (
      <p className="p-6 text-red-600">
        {(error as Error).message}
      </p>
    )
  }

  if (!inventory) {
    return <p className="p-6">Inventory not found</p>
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-xl mx-auto bg-white rounded-xl shadow border p-6">

        <h1 className="text-2xl font-bold mb-6">
          Edit Inventory
        </h1>

        {/* PRODUCT (READ-ONLY) */}
        <div className="mb-4">
          <label className="block text-sm font-medium mb-1">
            Product
          </label>
          <input
            value={inventory.product.name}
            disabled
            className="w-full px-4 py-2 border rounded bg-gray-100"
          />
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

        {/* STATUS (AUTO) */}
        <div className="mb-4">
          <label className="block text-sm font-medium mb-1">
            Status (Auto)
          </label>
          <input
            value={
              quantity > 0 ? "IN STOCK" : "OUT OF STOCK"
            }
            disabled
            className="w-full px-4 py-2 border rounded bg-gray-100"
          />
        </div>

        {/* META */}
        <div className="text-sm text-gray-500 mb-6 space-y-1">
          <p>Created By: {inventory.createdBy}</p>
          <p>Updated By: {inventory.updatedBy || "-"}</p>
          <p>
            Created At:{" "}
            {new Date(inventory.createdAt).toLocaleString()}
          </p>
          <p>
            Updated At:{" "}
            {new Date(inventory.updatedAt).toLocaleString()}
          </p>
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
            disabled={updateMutation.isPending}
            onClick={() =>
              updateMutation.mutate({ quantity })
            }
            className="px-4 py-2 bg-blue-600 text-white rounded disabled:opacity-50"
          >
            {updateMutation.isPending
              ? "Saving…"
              : "Save Changes"}
          </button>
        </div>

      </div>
    </div>
  )
}
