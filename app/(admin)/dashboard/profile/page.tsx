import { ProfileForm } from "@/components/features/user/profile"
import { SiteHeader } from "@/components/site-header"
import { SidebarInset } from "@/components/ui/sidebar"

export default function ProfilePage() {
  return (
    <SidebarInset>
      <SiteHeader title="Profile" />
      <div className="flex flex-1 items-center justify-center overflow-y-auto p-4">
        <ProfileForm />
      </div>
    </SidebarInset>
  )
}
