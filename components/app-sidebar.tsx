"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"

import { NavMain } from "@/components/nav-main"
import { NavUser } from "@/components/nav-user"
import { ThemeToggle } from "@/components/theme-toggle"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
} from "@/components/ui/sidebar"
import {
  BedDoubleIcon,
  LayoutDashboardIcon,
  ListIcon,
} from "lucide-react"

export function AppSidebar({
  user,
  kosId,
  ...props
}: {
  user: { name: string; email: string; avatar: string }
  kosId?: string
  counts?: { penghuniMenunggu?: number }
} & React.ComponentProps<typeof Sidebar>) {
  const navMain = [
    {
      title: "Dashboard",
      url: "/dashboard",
      icon: <LayoutDashboardIcon />,
    },
    {
      title: "Kos",
      url: "/dashboard/kos",
      icon: <ListIcon />,
    },
    ...(kosId
      ? [
          {
            title: "Kamar",
            url: `/dashboard/kos/${kosId}`,
            icon: <BedDoubleIcon />,
          },
        ]
      : []),
  ]
  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader>
        <div className="flex items-center justify-between gap-2 px-2 py-1.5">
          <Link
            href="/dashboard"
            className="flex items-center gap-2 font-medium"
            aria-label="Starter Kost beranda"
          >
            <div className="flex size-7 items-center justify-center rounded-md bg-primary">
              <Image
                src="/logo/logo.png"
                alt="Starter Kost"
                width={20}
                height={20}
                className="size-5 object-contain"
              />
            </div>
            <span className="text-base">Starter Kost</span>
          </Link>
          <ThemeToggle />
        </div>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={navMain} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter>
    </Sidebar>
  )
}
