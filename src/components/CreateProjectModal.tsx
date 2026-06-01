// src/components/CreateProjectModal.tsx
"use client"

import { useState, useRef } from "react"; // useRef eklendi
import { Plus, X, Loader2 } from "lucide-react";
import { createProject } from "@/app/actions";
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

export default function CreateProjectModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false); // Görsellik için
  
  // BÜYÜK SİHİR: React'ın gecikmesini yenen anlık, fiziksel kilit!
  const submitLock = useRef(false); 

  const handleOpenChange = (open: boolean) => {
    if (!open && !submitLock.current) {
      setIsOpen(false);
    } else if (open) {
      setIsOpen(true);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault(); 
    
    // KİLİT KONTROLÜ: Eğer kilitliyse, sonraki tıklamaları anında yok et!
    if (submitLock.current) return; 
    
    // KİLİDİ KAPAT: Beklemek yok, anında true yapıyoruz
    submitLock.current = true; 
    setIsSubmitting(true); // Görselliği (Loader) başlat
    
    try {
      const formData = new FormData(e.currentTarget);
      await createProject(formData);
      setIsOpen(false); 
    } catch (error) {
      console.error("Taslama goşulmady:", error);
    } finally {
      // İşlem tamamen bitince kilidi ve görselliği aç
      submitLock.current = false; 
      setIsSubmitting(false); 
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <button
          className="group flex items-center gap-2 bg-slate-900 text-white px-5 py-2.5 rounded-full hover:bg-blue-600 hover:shadow-xl hover:shadow-blue-500/20 transition-all duration-300 text-sm font-bold outline-none"
        >
          <div className="bg-white/20 rounded-full p-1 group-hover:rotate-90 transition-transform duration-300">
             <Plus size={16} className="text-white" strokeWidth={2.5} />
          </div>
          Taslama Goş
        </button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-lg border border-white bg-white/90 backdrop-blur-3xl shadow-2xl shadow-slate-200/50 p-0 overflow-hidden rounded-[32px] [&>button]:hidden">
        
        <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-blue-100/60 rounded-full blur-[80px] pointer-events-none" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[40%] h-[40%] bg-emerald-50/60 rounded-full blur-[60px] pointer-events-none" />

        <div className="relative z-20 p-8">
          <button 
            type="button"
            onClick={() => setIsOpen(false)} 
            disabled={isSubmitting} 
            className="absolute top-6 right-6 p-2 text-slate-400 hover:text-rose-600 bg-white hover:bg-rose-50 border border-slate-100 hover:border-rose-100 rounded-full transition-all shadow-sm z-50 outline-none disabled:opacity-50"
          >
            <X size={18} strokeWidth={2.5} />
          </button>

          <DialogHeader className="mb-6 text-left">
            <DialogTitle className="text-2xl font-bold tracking-tight text-slate-900 mb-1">
              Täze Taslama Goş
            </DialogTitle>
            <DialogDescription className="text-sm text-slate-500 font-medium tracking-wide">
              Sisteme täze bir sargyt taslamasyny giriziň.
            </DialogDescription>
          </DialogHeader>
          
          <form onSubmit={handleSubmit} className="flex flex-col gap-6 relative z-30">
            
            <div className="space-y-3">
              <Label className="text-xs font-bold text-slate-500 tracking-wide uppercase">
                Taslamanyň Ady
              </Label>
              <Input 
                required 
                type="text" 
                name="name" 
                placeholder="Meselem: Rahat Öý Akylly Öý Taslamasy" 
                disabled={isSubmitting} 
                className="w-full bg-white border-slate-200 rounded-2xl px-4 py-6 text-base text-slate-900 placeholder:text-slate-300 focus-visible:ring-2 focus-visible:ring-blue-500/20 focus-visible:border-blue-500 transition-all shadow-sm relative z-40 disabled:opacity-60" 
              />
            </div>

            <div className="space-y-3">
              <Label className="text-xs font-bold text-slate-500 tracking-wide uppercase">
                Günlük Kurs (USD/TMT)
              </Label>
              <div className="relative flex items-center">
                <span className="absolute left-4 text-slate-400 font-mono text-lg font-bold z-50">$</span>
                <Input 
                  required 
                  type="number" 
                  step="0.01" 
                  name="exchangeRate" 
                  defaultValue="19.5" 
                  disabled={isSubmitting} 
                  className="w-full bg-white border-slate-200 rounded-2xl pl-10 pr-4 py-6 text-base text-slate-900 font-mono font-bold focus-visible:ring-2 focus-visible:ring-blue-500/20 focus-visible:border-blue-500 transition-all shadow-sm relative z-40 disabled:opacity-60" 
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-4 pt-4 border-t border-slate-100">
              <Button 
                type="button" 
                variant="ghost"
                onClick={() => setIsOpen(false)} 
                disabled={isSubmitting} 
                className="rounded-full px-6 py-6 text-sm font-bold text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-all disabled:opacity-50"
              >
                Goýbolsun
              </Button>
              <Button 
                type="submit" 
                disabled={isSubmitting} 
                className="bg-slate-900 text-white hover:bg-blue-600 rounded-full px-8 py-6 text-sm font-bold tracking-wide transition-all shadow-md hover:shadow-xl hover:shadow-blue-500/30 flex items-center gap-2 disabled:opacity-70 disabled:cursor-wait"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    Saklanýar...
                  </>
                ) : (
                  "Ýatda Sakla"
                )}
              </Button>
            </div>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}