import { SearchX } from "lucide-react"

import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"

export function EmptyState() {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia>
          <SearchX />
        </EmptyMedia>
        <EmptyTitle>Tidak ada kamar yang cocok dengan filter</EmptyTitle>
      </EmptyHeader>
      <EmptyContent>
        <EmptyDescription>
          Coba ubah filter atau atur ulang untuk melihat semua kamar yang
          tersedia.
        </EmptyDescription>
      </EmptyContent>
    </Empty>
  )
}
