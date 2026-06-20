"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"

function isItemActive(pathname: string, url: string) {
  if (pathname === url) return true
  if (url === "/dashboard") return false
  return pathname.startsWith(`${url}/`)
}

export type NavMainItem = {
  title: string
  url: string
  icon?: React.ReactNode
  badge?: "penghuniMenunggu"
}

export function NavMain({
  items,
  counts,
}: {
  items: NavMainItem[]
  counts?: Partial<Record<NavMainItem["badge"] & string, number>>
}) {
  const pathname = usePathname()

  return (
    <SidebarGroup>
      <SidebarGroupContent className="flex flex-col gap-2">
        <SidebarMenu>
          {items.map((item) => {
            const count =
              item.badge && counts ? counts[item.badge] ?? 0 : 0
            return (
              <SidebarMenuItem key={item.title}>
                <SidebarMenuButton
                  asChild
                  isActive={isItemActive(pathname, item.url)}
                  tooltip={item.title}
                >
                  <Link href={item.url}>
                    {item.icon}
                    <span>{item.title}</span>
                  </Link>
                </SidebarMenuButton>
                {item.badge && count > 0 ? (
                  <SidebarMenuBadge>{count}</SidebarMenuBadge>
                ) : null}
              </SidebarMenuItem>
            )
          })}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  )
}
