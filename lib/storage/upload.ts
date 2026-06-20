import { createClient } from "@/lib/supabase/server"

import type { UploadBucket } from "@/lib/hooks/use-file-upload"

export type UploadBatchItem = { id: string; file: File }

export type UploadResult = { id: string; url: string }[]

function getExtension(file: File): string {
  const fromName = file.name.split(".").pop()
  if (fromName && fromName.length <= 5) return fromName.toLowerCase()
  if (file.type === "image/jpeg") return "jpg"
  if (file.type === "image/png") return "png"
  if (file.type === "image/webp") return "webp"
  return "bin"
}

function buildPath(
  bucket: UploadBucket,
  parentId: string,
  filename: string,
  ownerId?: string
): string {
  if (bucket === "profile-foto") {
    return `${parentId}/${filename}`
  }
  if (bucket === "kos-foto") {
    return `kos/${parentId}/${filename}`
  }
  if (bucket === "kamar-foto") {
    // path: {owner_id}/{kamar_id}/{filename}
    return `${ownerId ?? parentId}/${parentId}/${filename}`
  }
  if (bucket === "pembayaran-bukti") {
    return `${parentId}/${filename}`
  }
  return `kamar/${parentId}/${filename}`
}

type UploadArgs =
  | {
      bucket: "profile-foto" | "kos-foto" | "pembayaran-bukti"
      parentId: string
      items: UploadBatchItem[]
    }
  | {
      bucket: "kamar-foto"
      ownerId: string
      kamarId: string
      items: UploadBatchItem[]
    }

export async function uploadFotoBatch(
  parentOrArgs: string | UploadArgs,
  legacyBucket?: UploadBucket,
  legacyItems?: UploadBatchItem[]
): Promise<UploadResult> {
  // Resolve args
  let bucket: UploadBucket
  let parentId: string
  let ownerId: string | undefined
  let items: UploadBatchItem[]

  if (typeof parentOrArgs === "string") {
    // Legacy signature: uploadFotoBatch(parentId, bucket, items)
    parentId = parentOrArgs
    bucket = legacyBucket as UploadBucket
    items = legacyItems ?? []
  } else {
    bucket = parentOrArgs.bucket
    items = parentOrArgs.items
    if (parentOrArgs.bucket === "kamar-foto") {
      parentId = parentOrArgs.kamarId
      ownerId = parentOrArgs.ownerId
    } else {
      parentId = parentOrArgs.parentId
    }
  }

  if (items.length === 0) return []

  const supabase = await createClient()

  const tasks = items.map(async ({ id, file }) => {
    const ext = getExtension(file)
    const filename = `${crypto.randomUUID()}.${ext}`
    const path = buildPath(bucket, parentId, filename, ownerId)

    const { error } = await supabase.storage
      .from(bucket)
      .upload(path, file, {
        cacheControl: "3600",
        upsert: false,
        contentType: file.type,
      })

    if (error) {
      throw new Error(`Upload gagal: ${error.message}`)
    }

    const {
      data: { publicUrl },
    } = supabase.storage.from(bucket).getPublicUrl(path)

    return { id, url: publicUrl }
  })

  return Promise.all(tasks)
}

export async function deleteFoto(
  bucket: UploadBucket,
  publicUrl: string
): Promise<void> {
  const supabase = await createClient()

  const marker = `/storage/v1/object/public/${bucket}/`
  const idx = publicUrl.indexOf(marker)
  if (idx === -1) return

  const path = publicUrl.slice(idx + marker.length)

  const { error } = await supabase.storage.from(bucket).remove([path])
  if (error) {
    throw new Error(`Hapus gagal: ${error.message}`)
  }
}
