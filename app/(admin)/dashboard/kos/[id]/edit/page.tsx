import { notFound, redirect } from "next/navigation";

import { SiteHeader } from "@/components/site-header";
import {
  KosForm,
  type KosFormInitialValues,
} from "@/components/features/dashboard/kos/form";
import { SidebarInset } from "@/components/ui/sidebar";
import { getKosById } from "@/lib/queries/kos";
import { createClient } from "@/lib/supabase/server";
import { defaultKosValues, type KosValues } from "@/lib/validations/kos";

type EditKosPageProps = {
  params: Promise<{ id: string }>;
};

export default async function EditKosPage({ params }: EditKosPageProps) {
  const { id } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const kos = await getKosById(id);
  if (!kos) {
    notFound();
  }

  const { data: profile } = await supabase
    .from("profile")
    .select("nama_lengkap, no_whatsapp")
    .eq("id", user.id)
    .single();

  const fields: KosValues = {
    ...defaultKosValues,
    nama_kos: kos.nama_kos,
    tipe: kos.tipe,
    kota: kos.kota,
    alamat: kos.alamat,
    nama_pemilik: profile?.nama_lengkap ?? kos.nama_pemilik,
    wa_pemilik: profile?.no_whatsapp ?? kos.wa_pemilik,
    latitude: kos.latitude === null ? "" : String(kos.latitude),
    longitude: kos.longitude === null ? "" : String(kos.longitude),
    rekening_bank: kos.rekening_bank,
    nomor_rekening: kos.nomor_rekening,
    atas_nama: kos.atas_nama,
  };

  const initialValues: KosFormInitialValues = {
    kosId: kos.id,
    fields,
    fasilitas: kos.fasilitas_umum,
    peraturan: kos.peraturan_lainnya,
  };

  return (
    <SidebarInset>
      <SiteHeader title="Edit Kos" />
      <div className="flex flex-1 justify-center p-4 md:p-6">
        <KosForm
          mode="edit"
          namaPemilik={profile?.nama_lengkap ?? kos.nama_pemilik}
          waPemilik={profile?.no_whatsapp ?? kos.wa_pemilik}
          initialValues={initialValues}
        />
      </div>
    </SidebarInset>
  );
}
