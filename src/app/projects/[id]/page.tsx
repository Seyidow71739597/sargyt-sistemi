// src/app/projects/[id]/page.tsx
export const dynamic = "force-dynamic";
export const revalidate = 0;
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { FolderGit2, ArrowLeft } from "lucide-react";
import ProjectCategories from "@/components/ProjectCategories"; 
import ProjectSettingsModal from "@/components/ProjectSettingsModal";

export default async function ProjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: projectId } = await params;

  const project = await prisma.project.findUnique({
    where: { id: projectId },
    include: { 
      categories: {
        include: {
          products: true 
        }
      } 
    },
  });

  if (!project) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-12 text-center text-slate-500 font-medium tracking-wide">
        Taslama tapylmady.
      </div>
    );
  }

  return (
    // Aydınlık, ferah uçuk gri arka plan
    <main className="min-h-screen bg-[#F8FAFC] p-8 md:p-12 selection:bg-blue-100 relative overflow-hidden text-slate-900">
      
      {/* Light Mode için pastel yansımalar (Glow) */}
      <div className="absolute top-[-10%] right-[-5%] w-[40%] h-[40%] bg-blue-100/60 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[-5%] w-[30%] h-[30%] bg-emerald-100/40 rounded-full blur-[100px] pointer-events-none" />

      <div className="max-w-7xl mx-auto relative z-10">
        
        {/* Üst Kısım: Geri Butonu ve Başlık (Light Glassmorphism) */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-10 pb-8 border-b border-slate-200/60 gap-6">
          
          <div className="flex items-center gap-6">
            <Link 
              href="/" 
              className="p-3.5 rounded-2xl bg-white/60 border border-white hover:bg-white hover:shadow-md transition-all text-slate-500 hover:text-slate-900 backdrop-blur-md group shadow-sm"
            >
              <ArrowLeft size={22} strokeWidth={2} className="group-hover:-translate-x-1 transition-transform" />
            </Link>
            
            <div>
              <div className="flex items-center gap-4">
                <div className="bg-white/80 p-2.5 rounded-xl border border-white shadow-sm">
                   <FolderGit2 className="text-blue-600" size={26} strokeWidth={1.5} />
                </div>
                <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-900">
                  {project.name}
                </h1>
              </div>
              <p className="text-sm text-slate-500 mt-2 font-medium tracking-wide">
                Taslamanyň harytlaryny we hasabatlaryny dolandyryň.
              </p>
            </div>
          </div>
          
          <ProjectSettingsModal project={project} />
        </div>

        {/* Tablo Component'i */}
        <ProjectCategories project={project} />

      </div>
    </main>
  );
}