// src/components/ProjectSettingsModal.tsx
"use client"

import { useState, useTransition } from "react";
import { Settings, Save, Trash2, X } from "lucide-react";
import { updateProjectRates, deleteProject } from "@/app/actions";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

type Project = { id: string; name: string; exchangeRate: number; exchangeRateEur: number; };

export default function ProjectSettingsModal({ project }: { project: Project }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const handleDelete = () => {
    if (confirm("Bu taslamany we içindäki ÄHLI harytlary pozmak isleýärsiňizmi? Bu hereket yzyna gaýtarylmaýar!")) {
      startTransition(() => {
        // BÜYÜK SİHİR: project.name eklendi! 
        // Böylece actions.ts içindeki silme fonksiyonu "uploads/Proje_Adi" klasörünü bulup çöpe atabilecek.
        deleteProject(project.id, project.name);
      });
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <button
          className="group flex items-center gap-2 bg-white/60 border border-white text-slate-600 px-5 py-2.5 rounded-full hover:bg-white hover:text-blue-600 hover:border-slate-100 transition-all text-sm font-bold shadow-sm outline-none"
        >
          <Settings size={16} className="text-slate-400 group-hover:text-blue-600 group-hover:rotate-90 transition-transform duration-500" />
          Taslama Sazlamalary
        </button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-sm border border-white bg-white/90 backdrop-blur-3xl shadow-2xl shadow-slate-200/50 p-0 overflow-hidden rounded-[32px] [&>button]:hidden">
        
        <div className="absolute top-[-30%] left-[-10%] w-[70%] h-[70%] bg-blue-100/60 rounded-full blur-[80px] pointer-events-none" />

        <div className="relative z-10 p-8">
          <button 
            onClick={() => setIsOpen(false)} 
            className="absolute top-6 right-6 p-2 text-slate-400 hover:text-rose-600 bg-white hover:bg-rose-50 border border-slate-100 hover:border-rose-100 rounded-full transition-all shadow-sm z-50 outline-none"
          >
            <X size={18} strokeWidth={2.5} />
          </button>

          <DialogHeader className="mb-6 text-left border-b border-slate-100 pb-5">
            <DialogTitle className="text-2xl font-bold tracking-tight text-slate-900 mb-1">
              Sazlamalar
            </DialogTitle>
            <DialogDescription className="text-sm text-slate-500 font-medium tracking-wide">
              Taslamanyň adyny we kurslaryny üýtgediň ýa-da pozup aýryň.
            </DialogDescription>
          </DialogHeader>
          
          <form action={async (formData) => {
            await updateProjectRates(formData);
            setIsOpen(false);
          }} className="flex flex-col gap-6">
            
            <input type="hidden" name="projectId" value={project.id} />

            <div className="space-y-3">
              <Label className="text-xs font-bold text-slate-500 tracking-wide uppercase">Taslamanyň Ady</Label>
              <Input required type="text" name="name" defaultValue={project.name} className="w-full bg-white border-slate-200 rounded-2xl px-4 py-6 text-base text-slate-900 font-bold focus-visible:ring-2 focus-visible:ring-blue-500/20 focus-visible:border-blue-500 transition-all shadow-sm" />
            </div>

            <div className="space-y-3">
              <Label className="text-xs font-bold text-slate-500 tracking-wide uppercase">USD Kursy ($)</Label>
              <Input required type="number" step="0.01" name="exchangeRate" defaultValue={project.exchangeRate} className="w-full bg-white border-slate-200 rounded-2xl px-4 py-6 text-base text-slate-900 font-mono font-bold focus-visible:ring-2 focus-visible:ring-blue-500/20 focus-visible:border-blue-500 transition-all shadow-sm" />
            </div>

            <div className="space-y-3">
              <Label className="text-xs font-bold text-slate-500 tracking-wide uppercase">EUR Kursy (€)</Label>
              <Input required type="number" step="0.01" name="exchangeRateEur" defaultValue={project.exchangeRateEur} className="w-full bg-white border-slate-200 rounded-2xl px-4 py-6 text-base text-slate-900 font-mono font-bold focus-visible:ring-2 focus-visible:ring-blue-500/20 focus-visible:border-blue-500 transition-all shadow-sm" />
            </div>

            <div className="flex flex-col gap-3 mt-2 pt-6 border-t border-slate-100">
              <Button type="submit" className="w-full bg-slate-900 text-white hover:bg-blue-600 rounded-full py-6 text-sm font-bold tracking-wide transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2">
                <Save size={18} /> Üýtgeşmeleri Sakla
              </Button>
              
              <Button type="button" onClick={handleDelete} disabled={isPending} className="w-full bg-rose-50 text-rose-600 hover:bg-rose-100 hover:text-rose-700 border border-rose-200/60 rounded-full py-6 text-sm font-bold tracking-wide transition-all flex items-center justify-center gap-2 shadow-sm">
                <Trash2 size={18} /> {isPending ? "Pozulýar..." : "Taslamany Poz"}
              </Button>
            </div>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}