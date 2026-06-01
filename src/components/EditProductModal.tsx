// src/components/EditProductModal.tsx
"use client"

import { useState, useRef } from "react";
import { Edit, Save, ImagePlus, X, UploadCloud, Loader2 } from "lucide-react";
// DİKKAT: uploadImageAction eklendi
import { updateProduct, uploadImageAction } from "@/app/actions";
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

type Product = {
  id: string; name: string; brand: string | null; unit: string | null; country: string | null;
  quantity: number; price: number; currency: string; url: string | null;
  imageUrl: string | null; 
};

export default function EditProductModal({ product, projectName }: { product: Product, projectName: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const [currency, setCurrency] = useState(product.currency);
  const [isUploading, setIsUploading] = useState(false);

  const [preview, setPreview] = useState<string | null>(product.imageUrl);
  const [externalUrl, setExternalUrl] = useState<string | null>(null); 
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const submitLock = useRef(false);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement> | React.DragEvent<HTMLDivElement>) => {
    let file: File | null = null;
    
    if ('dataTransfer' in e && e.dataTransfer.files.length > 0) {
      file = e.dataTransfer.files[0];
    } else if ('target' in e && (e.target as HTMLInputElement).files) {
      file = (e.target as HTMLInputElement).files![0];
    }

    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = () => {
        setPreview(reader.result as string);
        setExternalUrl(null);
      };
      reader.readAsDataURL(file);
      
      if (fileInputRef.current && 'dataTransfer' in e) {
        const dataTransfer = new DataTransfer();
        dataTransfer.items.add(file);
        fileInputRef.current.files = dataTransfer.files;
      }
      return;
    }

    // Google'dan Sürükle Bırak Desteği
    if ('dataTransfer' in e) {
      const html = e.dataTransfer.getData('text/html');
      const url = e.dataTransfer.getData('text/uri-list') || e.dataTransfer.getData('text/plain');
      
      let extractedUrl = null;
      if (html) {
        const match = html.match(/src\s*=\s*"([^"]+)"/);
        if (match) extractedUrl = match[1];
      } else if (url && url.startsWith('http')) {
        extractedUrl = url;
      }

      if (extractedUrl) {
        setPreview(extractedUrl); 
        setExternalUrl(extractedUrl); 
        if (fileInputRef.current) fileInputRef.current.value = ""; 
      }
    }
  };

  const closeModal = () => {
    setIsOpen(false);
    setPreview(product.imageUrl);
    setExternalUrl(null);
    submitLock.current = false;
    setIsUploading(false);
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (submitLock.current) return;
    submitLock.current = true;
    setIsUploading(true);

    try {
      const formElement = e.currentTarget;
      const formData = new FormData(formElement);
      
      const file = fileInputRef.current?.files?.[0];
      const productName = formData.get("name") as string;

      // YENİ MİMARİ: Eğer bilgisayardan dosya seçildiyse veya Google'dan link sürüklendiyse Server Action'a yolla
      if (file || externalUrl) {
        const uploadData = new FormData();
        uploadData.append("projectName", projectName);
        uploadData.append("productName", productName);
        
        if (file) {
            uploadData.append("file", file);
        } else if (externalUrl) {
            uploadData.append("externalUrl", externalUrl);
        }

        const result = await uploadImageAction(uploadData);
        
        if (result.success) {
          formData.set("imageUrl", result.url!); 
        }
      } else {
        // Yeni resim seçilmediyse eski resmi koru
        formData.set("imageUrl", product.imageUrl || "");
      }

      await updateProduct(formData);
      closeModal();
    } catch (error) {
      console.error("Güncelleme hatası:", error);
    } finally {
      submitLock.current = false;
      setIsUploading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => {
        if (!open && !submitLock.current) closeModal();
        else if (open) setIsOpen(true);
    }}>
      <DialogTrigger asChild>
        <button 
          className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all outline-none"
          title="Üýtget"
        >
          <Edit size={16} strokeWidth={2.5} />
        </button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-4xl border border-white bg-white/90 backdrop-blur-3xl shadow-2xl shadow-slate-200/50 p-0 overflow-hidden rounded-[32px] [&>button]:hidden">
        
        <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-blue-100/60 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[40%] h-[40%] bg-emerald-50/60 rounded-full blur-[80px] pointer-events-none" />

        <div className="relative z-10 p-6 sm:p-10 max-h-[90vh] overflow-y-auto scrollbar-hide">
          <button 
            type="button"
            onClick={closeModal} 
            disabled={isUploading}
            className="absolute top-6 right-6 sm:top-8 sm:right-8 p-2 text-slate-400 hover:text-rose-600 bg-white hover:bg-rose-50 border border-slate-100 hover:border-rose-100 rounded-full transition-all shadow-sm z-50 outline-none disabled:opacity-50"
          >
            <X size={18} strokeWidth={2.5} />
          </button>
          
          <DialogHeader className="mb-8 text-left border-b border-slate-100 pb-6">
            <DialogTitle className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mb-2">
              Harydy Üýtget
            </DialogTitle>
            <DialogDescription className="text-sm text-slate-500 font-medium tracking-wide">
              Harydyň maglumatlaryny we suratyny täzeläň.
            </DialogDescription>
          </DialogHeader>
          
          <form onSubmit={handleSubmit} className="flex flex-col md:flex-row gap-10 w-full">
            
            <input type="hidden" name="id" value={product.id} />

            {/* --- SOL TARAF: RESİM YÜKLEME --- */}
            <div className="w-full md:w-1/3 shrink-0 flex flex-col gap-3">
              <Label className="text-xs font-bold text-slate-500 tracking-wide uppercase">Haryt Suraty</Label>
              <div 
                className={`relative w-full aspect-square rounded-[24px] border-2 border-dashed flex flex-col items-center justify-center overflow-hidden transition-all cursor-pointer group ${
                  isDragging 
                    ? "border-blue-500 bg-blue-50/50" 
                    : preview 
                      ? "border-transparent shadow-md" 
                      : "border-slate-300 bg-slate-50/50 hover:bg-slate-100 hover:border-slate-400"
                }`}
                onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => { e.preventDefault(); setIsDragging(false); handleImageChange(e); }}
                onClick={() => !isUploading && fileInputRef.current?.click()}
              >
                {preview ? (
                  <>
                    <img src={preview} alt="Preview" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 bg-white" />
                    <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <span className="text-white text-sm font-bold bg-slate-900/50 px-5 py-2.5 rounded-full backdrop-blur-md shadow-lg">Üýtget</span>
                    </div>
                  </>
                ) : (
                  <div className="flex flex-col items-center text-slate-400 p-6 text-center group-hover:text-blue-600 transition-colors">
                    <div className="bg-white p-4 rounded-full mb-4 shadow-sm group-hover:scale-110 transition-transform border border-slate-100">
                        <ImagePlus size={32} strokeWidth={1.5} />
                    </div>
                    <span className="text-sm font-bold text-slate-600 group-hover:text-blue-600">Suraty çalşyryň</span>
                    <span className="text-xs mt-1 opacity-80">ýa-da täze surat saýlaň</span>
                  </div>
                )}
                <input ref={fileInputRef} type="file" name="image" accept="image/*" className="hidden" onChange={handleImageChange} />
              </div>
            </div>

            {/* --- SAĞ TARAF: FORMLAR --- */}
            <div className="w-full md:w-2/3 grid grid-cols-1 sm:grid-cols-2 gap-6 h-fit">
              
              <div className="flex flex-col gap-3 sm:col-span-2 w-full">
                <Label className="text-xs font-bold text-slate-500 tracking-wide uppercase">Harydyň Ady *</Label>
                <Input required type="text" name="name" defaultValue={product.name} disabled={isUploading} className="w-full bg-white border-slate-200 rounded-2xl px-4 py-6 text-base text-slate-900 focus-visible:ring-2 focus-visible:ring-blue-500/20 focus-visible:border-blue-500 transition-all shadow-sm disabled:opacity-60" />
              </div>

              <div className="flex flex-col gap-3 w-full">
                <Label className="text-xs font-bold text-slate-500 tracking-wide uppercase">Markasy</Label>
                <Input type="text" name="brand" defaultValue={product.brand || ""} disabled={isUploading} className="w-full bg-white border-slate-200 rounded-2xl px-4 py-6 text-base text-slate-900 focus-visible:ring-2 focus-visible:ring-blue-500/20 focus-visible:border-blue-500 transition-all shadow-sm disabled:opacity-60" />
              </div>

              <div className="flex flex-col gap-3 w-full">
                <Label className="text-xs font-bold text-slate-500 tracking-wide uppercase">Öndürilen Ýurdy</Label>
                <Input type="text" name="country" defaultValue={product.country || ""} disabled={isUploading} placeholder="Meselem: Hytaý, Türkiýe" className="w-full bg-white border-slate-200 rounded-2xl px-4 py-6 text-base text-slate-900 placeholder:text-slate-300 focus-visible:ring-2 focus-visible:ring-blue-500/20 focus-visible:border-blue-500 transition-all shadow-sm disabled:opacity-60" />
              </div>

              <div className="flex flex-col gap-3 w-full">
                <Label className="text-xs font-bold text-slate-500 tracking-wide uppercase">Ölçegi</Label>
                <Input type="text" name="unit" defaultValue={product.unit || ""} disabled={isUploading} className="w-full bg-white border-slate-200 rounded-2xl px-4 py-6 text-base text-slate-900 focus-visible:ring-2 focus-visible:ring-blue-500/20 focus-visible:border-blue-500 transition-all shadow-sm disabled:opacity-60" />
              </div>

              <div className="flex flex-col gap-3 w-full">
                <Label className="text-xs font-bold text-slate-500 tracking-wide uppercase">Sany *</Label>
                <Input required type="number" step="0.01" name="quantity" defaultValue={product.quantity} disabled={isUploading} className="w-full bg-white border-slate-200 rounded-2xl px-4 py-6 text-base text-slate-900 font-mono font-bold focus-visible:ring-2 focus-visible:ring-blue-500/20 focus-visible:border-blue-500 transition-all shadow-sm disabled:opacity-60" />
              </div>

              <div className="flex flex-col sm:flex-row gap-4 sm:col-span-2 w-full">
                <div className="flex flex-col gap-3 w-full sm:w-1/3">
                  <Label className="text-xs font-bold text-slate-500 tracking-wide uppercase">Pul Birligi</Label>
                  <select 
                    name="currency" 
                    value={currency} 
                    onChange={(e) => setCurrency(e.target.value)} 
                    disabled={isUploading}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3.5 text-base font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 appearance-none shadow-sm cursor-pointer disabled:opacity-60"
                  >
                    <option value="USD">USD ($)</option>
                    <option value="EUR">EUR (€)</option>
                    <option value="TMT">TMT (m)</option>
                  </select>
                </div>
                
                <div className="flex flex-col gap-3 w-full sm:w-2/3">
                  <Label className="text-xs font-bold text-slate-500 tracking-wide uppercase">Bahasy *</Label>
                  <div className="relative flex items-center w-full">
                    <span className="absolute left-4 text-slate-400 font-mono text-lg font-bold">{currency === "USD" ? "$" : currency === "EUR" ? "€" : "m"}</span>
                    <Input required type="number" step="0.01" name="price" defaultValue={product.price} disabled={isUploading} className="w-full bg-white border-slate-200 rounded-2xl pl-10 pr-4 py-6 text-base text-slate-900 font-mono font-bold focus-visible:ring-2 focus-visible:ring-blue-500/20 focus-visible:border-blue-500 transition-all shadow-sm disabled:opacity-60" />
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-3 sm:col-span-2 w-full">
                <Label className="text-xs font-bold text-slate-500 tracking-wide uppercase">Link</Label>
                <Input type="url" name="url" defaultValue={product.url || ""} disabled={isUploading} className="w-full bg-white border-slate-200 rounded-2xl px-4 py-6 text-base text-slate-900 focus-visible:ring-2 focus-visible:ring-blue-500/20 focus-visible:border-blue-500 transition-all shadow-sm disabled:opacity-60" />
              </div>
              
              <div className="sm:col-span-2 flex justify-end mt-4 pt-6 border-t border-slate-100 w-full gap-4">
                <Button 
                    type="button" 
                    variant="ghost"
                    onClick={closeModal} 
                    disabled={isUploading}
                    className="rounded-full px-6 py-6 text-sm font-bold text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-all disabled:opacity-50"
                >
                    Goýbolsun
                </Button>
                <Button 
                    type="submit" 
                    disabled={isUploading}
                    className="bg-slate-900 text-white hover:bg-blue-600 rounded-full px-8 py-6 text-sm font-bold tracking-wide transition-all shadow-md hover:shadow-xl hover:shadow-blue-500/30 flex items-center gap-2 disabled:opacity-70 disabled:cursor-wait"
                >
                    {isUploading ? (
                      <>
                        <Loader2 size={18} className="animate-spin" />
                        Ýüklenýär...
                      </>
                    ) : (
                      <>
                        <Save size={18} /> Üýtgeşmeleri Sakla
                      </>
                    )}
                </Button>
              </div>

            </div>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
} 