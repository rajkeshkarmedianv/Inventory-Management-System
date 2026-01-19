"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

export default function Sidebar() {
  const pathname = usePathname()

  const linkClass = (path: string) =>
    `flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-all duration-200 ${
      pathname === path
        ? "bg-blue-600 text-white shadow-lg shadow-blue-500/50"
        : "text-gray-300 hover:bg-gray-800 hover:text-white"
    }`

  const menuItems = [
    { href: "/dashboard", label: "Dashboard", icon: "D" },
    { href: "/products", label: "Products", icon: "📦" },
    { href: "/users", label: "Users", icon: "👥" },
    { href: "/inventory", label: "Inventory", icon: "📊" },
    { href: "/stats", label: "Stats", icon: "📈" },
  ]

  return (
    <aside className="w-64 bg-gray-900 text-white p-6 border-r border-gray-800 shadow-xl">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-white mb-1">Inventory Pro</h2>
       
      </div>

      <nav className="space-y-2">
        {menuItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={linkClass(item.href)}
          >
            <span className="text-xl">{item.icon}</span>
            <span>{item.label}</span>
          </Link>
        ))}
      </nav>

      
    </aside>
  )
}
