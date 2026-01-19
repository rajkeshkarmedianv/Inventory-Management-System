"use client"

import { useContext } from "react"
import { ThemeContext } from "@/app/context/ThemeContext"

export interface FilterConfig {
  type: "input" | "select" | "date"
  name: string
  placeholder?: string
  options?: string[]
}

export default function Navbar({ filters }: { filters: FilterConfig[] }) {
  const { dark, setDark } = useContext(ThemeContext)

  return (
    <header className="sticky top-0 z-50 flex justify-between items-center px-6 py-4 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 shadow-sm backdrop-blur-sm">
      {/* Filters */}
      <div className="flex gap-3 flex-wrap">
        {filters.map((f) => {
          if (f.type === "input") {
            return (
              <input
                key={f.name}
                placeholder={f.placeholder}
                className="px-4 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 shadow-sm hover:shadow-md"
              />
            )
          }

          if (f.type === "select") {
            return (
              <select
                key={f.name}
                className="px-4 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 shadow-sm hover:shadow-md cursor-pointer"
              >
                <option value="">{f.placeholder}</option>
                {f.options?.map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            )
          }

          if (f.type === "date") {
            return (
              <input
                key={f.name}
                type="date"
                className="px-4 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 shadow-sm hover:shadow-md"
              />
            )
          }
        })}
      </div>

      {/* Actions */}
      <div className="flex gap-3 items-center">
        <button
          onClick={() => setDark(!dark)}
          className="px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-all duration-200 shadow-sm hover:shadow-md focus:outline-none focus:ring-2 focus:ring-gray-400"
          aria-label="Toggle theme"
        >
          {dark ? "☀️" : "🌙"}
        </button>

        <button className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-all duration-200 shadow-sm hover:shadow-md focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2">
          Logout
        </button>
      </div>
    </header>
  )
}
