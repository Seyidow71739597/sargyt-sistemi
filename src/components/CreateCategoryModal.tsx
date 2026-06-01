// src/components/CreateCategoryModal.tsx
"use client"

import { useState } from "react";
import { Plus, X } from "lucide-react"; // 1. X ikonu eklendi
import { createCategory } from "@/app/actions";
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

export default function CreateCategoryModal({ projectId }: { projectId: string }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <button 
          className="group p-2.5 ml-1 rounded-2xl bg-white/60 border border-white text-slate-400 hover:text-blue-600 hover:bg-white hover:shadow-sm transition-all outline-none"
          title="Täze Bölüm Goş"
        >
          <Plus size={18} strokeWidth={2.5} className="group-hover:rotate-90 transition-transform duration-300" />
        </button>
      </DialogTrigger>

      {/* 2. [&>button]:hidden eklendi */}
      <DialogContent className="sm:max-w-md border border-white bg-white/90 backdrop-blur-3xl shadow-2xl shadow-slate-200/50 p-0 overflow-hidden rounded-[32px] [&>button]:hidden">
        
        <div className="absolute top-[-30%] right-[-10%] w-[60%] h-[60%] bg-blue-100/50 rounded-full blur-[80px] pointer-events-none" />

        <div className="relative z-10 p-8">
          
          {/* 3. YENİ LÜKS X BUTONU EKLENDİ */}
          <button 
            type="button"
            onClick={() => setIsOpen(false)} 
            className="absolute top-6 right-6 p-2 text-slate-400 hover:text-rose-600 bg-white hover:bg-rose-50 border border-slate-100 hover:border-rose-100 rounded-full transition-all shadow-sm z-50 outline-none"
          >
            <X size={18} strokeWidth={2.5} />
          </button>

          <DialogHeader className="mb-6 text-left">
            <DialogTitle className="text-2xl font-bold tracking-tight text-slate-900 mb-1">
              Täze Bölüm Goş
            </DialogTitle>
            <DialogDescription className="text-sm text-slate-500 font-medium tracking-wide">
            </DialogDescription>
          </DialogHeader>
          
          <form action={async (formData) => {
            await createCategory(formData);
            setIsOpen(false);
          }} className="flex flex-col gap-6">
            
            <input type="hidden" name="projectId" value={projectId} />

            <div className="space-y-3">
              <Label className="text-xs font-bold text-slate-500 tracking-wide uppercase">
                Bölümiň Ady
              </Label>
              <Input 
                required 
                type="text" 
                name="name" 
                placeholder="Meselem: Santehnika" 
                className="w-full bg-white border-slate-200 rounded-2xl px-4 py-6 text-base text-slate-900 placeholder:text-slate-300 focus-visible:ring-2 focus-visible:ring-blue-500/20 focus-visible:border-blue-500 transition-all shadow-sm" 
              />
            </div>

            <div className="flex justify-end gap-3 mt-2 pt-6 border-t border-slate-100">
              <Button 
                type="button" 
                variant="ghost"
                onClick={() => setIsOpen(false)} 
                className="rounded-full px-6 py-6 text-sm font-bold text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-all"
              >
                Goýbolsun
              </Button>
              <Button 
                type="submit" 
                className="bg-slate-900 text-white hover:bg-blue-600 rounded-full px-8 py-6 text-sm font-bold tracking-wide transition-all shadow-md hover:shadow-xl hover:shadow-blue-500/30"
              >
                Bölümi Sakla
              </Button>
            </div>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}