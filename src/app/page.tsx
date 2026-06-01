// src/app/page.tsx
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { FolderGit2, ArrowUpRight } from "lucide-react";
import CreateProjectModal from "@/components/CreateProjectModal";
import { Card } from "@/components/ui/card";

// BÜTÜN ÖNBELLEK (CACHE) SORUNLARINI ÇÖZEN O SİHİRLİ SATIR:
export const dynamic = "force-dynamic";

export default async function ProjectsPage() {
  const projects = await prisma.project.findMany({
    orderBy: { createdAt: "desc" },
  });

  return (
    // Arka planı uçuk gri/buz mavisi yaptık ki beyaz cam efekti kendini göstersin
    <main className="min-h-screen bg-[#F8FAFC] p-8 md:p-12 selection:bg-blue-100 relative overflow-hidden text-slate-900">
      
      {/* Aydınlık Mod için pastel yansımalar (Glow) */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-100/60 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[30%] h-[30%] bg-emerald-100/40 rounded-full blur-[100px] pointer-events-none" />

      <div className="max-w-7xl mx-auto relative z-10">
        
        {/* Header - Siyah yazılar ve ferah görünüm */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-16 gap-6">
          <div>
            <h1 className="text-4xl font-bold tracking-tight text-slate-900 mb-2">
              Taslamalar
            </h1>
            <p className="text-sm text-slate-500 font-medium tracking-wide">
              Ähli sargytlaryňyzy we harytlaryňyzy bir ýerden dolandyryň.
            </p>
          </div>
          <CreateProjectModal />
        </div>

        {/* Projects Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {projects.length === 0 ? (
            // Boş Durum (Empty State) - Beyaz Cam Efekti
            <div className="col-span-full bg-white/60 backdrop-blur-xl border border-white shadow-xl shadow-slate-200/40 rounded-[32px] p-20 flex flex-col items-center justify-center text-center">
              <div className="bg-white p-5 rounded-full mb-6 border border-slate-100 shadow-sm">
                <FolderGit2 className="text-slate-400" size={48} strokeWidth={1} />
              </div>
              <p className="text-xl font-bold text-slate-800">Heniz hiç hili taslama ýok.</p>
              <p className="text-sm mt-2 text-slate-500">Täze taslama goşup işe başlaň.</p>
            </div>
          ) : (
            projects.map((project) => (
              <Link
                key={project.id}
                href={`/projects/${project.id}`}
                className="group outline-none"
              >
                {/* İŞTE O BEYAZ PREMIUM KART (Light Glassmorphism) */}
                <Card className="relative overflow-hidden rounded-[32px] h-[260px] border border-white/80 bg-white/50 backdrop-blur-xl hover:bg-white/90 transition-all duration-500 cursor-pointer flex flex-col justify-between p-6 shadow-xl shadow-slate-200/40 hover:shadow-2xl hover:shadow-slate-200/60 hover:-translate-y-1">
                  
                  {/* Üst Kısım: İkon ve Etiket */}
                  <div className="relative z-10 flex justify-between items-start w-full">
                    <div className="bg-white/80 backdrop-blur-md border border-slate-100 p-3.5 rounded-2xl group-hover:scale-105 transition-transform duration-300 shadow-sm">
                      <FolderGit2 className="text-slate-700 w-6 h-6" strokeWidth={1.5} />
                    </div>
                    {/* Sağ üstteki minik durum etiketi */}
                    <span className="bg-white/60 backdrop-blur-md border border-white px-4 py-1.5 rounded-full text-[11px] font-bold tracking-wide text-slate-500 shadow-sm">
                      Taslama
                    </span>
                  </div>

                  {/* Alt Kısım: Başlık ve Buton */}
                  <div className="relative z-10 flex items-end justify-between mt-auto">
                    <div className="pr-4">
                      <h2 className="text-2xl font-bold tracking-tight mb-1 text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-2">
                        {project.name}
                      </h2>
                      <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">
                        Sargyt Dolandyryşy
                      </p>
                    </div>
                    
                    {/* Sağ Alttaki Siyah Yuvarlak Ok Butonu */}
                    <div className="bg-slate-900 text-white p-3.5 rounded-full group-hover:bg-blue-600 group-hover:rotate-12 transition-all duration-300 shrink-0 shadow-md">
                      <ArrowUpRight className="w-5 h-5" />
                    </div>
                  </div>
                </Card>
              </Link>
            ))
          )}
        </div>

      </div>
    </main>
  );
}