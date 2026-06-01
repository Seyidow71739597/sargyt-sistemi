// src/components/ProjectCategories.tsx
"use client"

import { useState, useMemo, useTransition } from "react";
import { Plus, FileSpreadsheet, Calculator, Trash2, Search, FilterX, X, Edit2, Check, ArrowRight } from "lucide-react";
import CreateProductModal from "./CreateProductModal";
import EditProductModal from "./EditProductModal";
import { deleteProduct, deleteCategory, updateCategory } from "@/app/actions";
import CreateCategoryModal from "./CreateCategoryModal";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";

type Product = {
  id: string; name: string; brand: string | null; unit: string | null; country: string | null;
  quantity: number; price: number; currency: string; imageUrl: string | null; url: string | null;
  categoryName?: string; 
};

type Category = { id: string; name: string; products: Product[] };
type Project = { id: string; name: string; exchangeRate: number; exchangeRateEur: number; categories: Category[] };

export default function ProjectCategories({ project }: { project: Project }) {
  const [activeCategoryId, setActiveCategoryId] = useState(project.categories[0]?.id || "");
  const [totalCurrency, setTotalCurrency] = useState<"TMT" | "USD" | "EUR">("TMT");
  const [isPending, startTransition] = useTransition();
  const [searchTerm, setSearchTerm] = useState("");
  
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [editCategoryName, setEditCategoryName] = useState("");

  const [zoomedImageUrl, setZoomedImageUrl] = useState<string | null>(null);
  const [previewData, setPreviewData] = useState<{ url: string, top: number, left: number } | null>(null);

  const activeCategory = project.categories.find(c => c.id === activeCategoryId);
  const protectedCategories = ["Sargyt", "Nusga Sargytlar"];

  const displayedProducts = useMemo(() => {
    if (!activeCategory) return [];
    let baseProducts: Product[] = [];
    
    if (activeCategory.name === "Sargyt") {
      project.categories.forEach(cat => {
        if (cat.name !== "Nusga Sargytlar") {
          const productsWithCatName = cat.products.map(p => ({
            ...p, categoryName: cat.name === "Sargyt" ? "Sargyt (Özi)" : cat.name
          }));
          baseProducts = [...baseProducts, ...productsWithCatName];
        }
      });
    } else {
      baseProducts = activeCategory.products.map(p => ({ ...p, categoryName: activeCategory.name }));
    }

    if (searchTerm.trim() !== "") {
      const lowerTerm = searchTerm.toLowerCase();
      baseProducts = baseProducts.filter(p => 
        p.name.toLowerCase().includes(lowerTerm) || 
        (p.brand && p.brand.toLowerCase().includes(lowerTerm)) ||
        (p.country && p.country.toLowerCase().includes(lowerTerm))
      );
    }
    return baseProducts;
  }, [activeCategory, project.categories, searchTerm]);

  const totals = useMemo(() => {
    const totalTmt = displayedProducts.reduce((acc, product) => {
      let tmtPrice = product.price;
      if (product.currency === "USD") tmtPrice = product.price * project.exchangeRate;
      if (product.currency === "EUR") tmtPrice = product.price * project.exchangeRateEur;
      return acc + (tmtPrice * product.quantity);
    }, 0);
    return { tmt: totalTmt, usd: totalTmt / project.exchangeRate, eur: totalTmt / project.exchangeRateEur };
  }, [displayedProducts, project.exchangeRate, project.exchangeRateEur]);

  const handleDelete = (id: string) => {
    if (confirm("Bu harydy silmek isleýärsiňizmi?")) startTransition(() => { deleteProduct(id); });
  };

  const handleDeleteCat = (id: string, name: string) => {
    if (protectedCategories.includes(name)) return alert("Bu esasy bölümi pozup bilmersiňiz!");
    if (confirm(`"${name}" bölümini we içindäki ähli harytlary pozmak isleýärsiňizmi?`)) {
      startTransition(async () => {
        await deleteCategory(id);
        setActiveCategoryId(project.categories[0]?.id || "");
      });
    }
  };

  const handleUpdateCat = (id: string) => {
    if (!editCategoryName.trim()) return;
    const formData = new FormData();
    formData.append("id", id);
    formData.append("name", editCategoryName);
    startTransition(async () => {
      await updateCategory(formData);
      setEditingCategoryId(null);
    });
  };

  const exportToExcel = async () => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet(activeCategory?.name || "Harytlar");

    worksheet.columns = [
      { header: 'NO', key: 'no', width: 6 },
      { header: 'Surat', key: 'picture', width: 16 },
      { header: 'Haryt Ady', key: 'name', width: 35 },
      { header: 'Markasy', key: 'brand', width: 20 },
      { header: 'Ýurdy', key: 'country', width: 20 },
      { header: 'Ölçegi', key: 'unit', width: 12 },
      { header: 'Sany', key: 'qty', width: 10 },
      { header: 'Baha (TMT)', key: 'priceTmt', width: 15 },
      { header: 'Baha (USD)', key: 'priceUsd', width: 15 },
      { header: 'Jemi (TMT)', key: 'totalTmt', width: 18 },
      { header: 'Jemi (USD)', key: 'totalUsd', width: 18 },
    ];

    const headerRow = worksheet.getRow(1);
    headerRow.height = 35;
    headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 11 };
    headerRow.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F172A' } };
    headerRow.alignment = { vertical: 'middle', horizontal: 'center' };

    let grandTotalUsd = 0;
    let grandTotalTmt = 0;

    for (let i = 0; i < displayedProducts.length; i++) {
      const product = displayedProducts[i];
      const rowIndex = i + 2;
      const row = worksheet.getRow(rowIndex);
      row.height = 80;

      let pUsd = 0;
      let pTmt = 0;

      if (product.currency === "USD") {
        pUsd = product.price;
        pTmt = product.price * project.exchangeRate;
      } else if (product.currency === "EUR") {
        pTmt = product.price * project.exchangeRateEur;
        pUsd = pTmt / project.exchangeRate;
      } else {
        pTmt = product.price;
        pUsd = product.price / project.exchangeRate;
      }

      const tUsd = pUsd * product.quantity;
      const tTmt = tUsd * project.exchangeRate;

      grandTotalUsd += tUsd;
      grandTotalTmt += tTmt;

      row.values = {
        no: i + 1,
        picture: '',
        name: product.name,
        brand: product.brand || '-',
        country: product.country || '-',
        unit: product.unit || '-',
        qty: product.quantity,
        priceUsd: `$${pUsd.toFixed(2)}`,
        priceTmt: `${pTmt.toFixed(2)} m`,
        totalUsd: `$${tUsd.toFixed(2)}`,
        totalTmt: `${tTmt.toFixed(2)} m`
      };

      row.eachCell((cell) => {
        cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
        cell.border = {
          top: { style: 'thin', color: { argb: 'FFE2E8F0' } },
          left: { style: 'thin', color: { argb: 'FFE2E8F0' } },
          bottom: { style: 'thin', color: { argb: 'FFE2E8F0' } },
          right: { style: 'thin', color: { argb: 'FFE2E8F0' } }
        };
      });

      // --- %100 FİZİKSEL RESİM GÖMME MOTORU ---
      if (product.imageUrl) {
        try {
          let base64Data = "";
          let extension: "png" | "jpeg" = "jpeg";

          if (product.imageUrl.startsWith("data:image")) {
            const parts = product.imageUrl.split(",");
            base64Data = parts[1];
            extension = product.imageUrl.includes("png") ? "png" : "jpeg";
          } else {
            // Eğer resim "/uploads/Rahat Oy/resim.jpg" formatındaysa tam URL yapıyoruz
            let fetchUrl = product.imageUrl;
            if (fetchUrl.startsWith('/')) {
              fetchUrl = window.location.origin + fetchUrl;
            }

            const response = await fetch(fetchUrl);
            if (response.ok) {
              const blob = await response.blob();
              const base64String = await new Promise<string>((resolve) => {
                const reader = new FileReader();
                reader.onloadend = () => resolve(reader.result as string);
                reader.readAsDataURL(blob);
              });
              base64Data = base64String.split(",")[1];
              extension = product.imageUrl.toLowerCase().endsWith(".png") ? "png" : "jpeg";
            }
          }

          if (base64Data) {
            const imageId = workbook.addImage({
              base64: base64Data,
              extension: extension,
            });

            // @ts-ignore
            worksheet.addImage(imageId, { 
              tl: { col: 1.1, row: rowIndex - 0.9 } as any, 
              br: { col: 2.0, row: rowIndex - 0.1 } as any, 
              editAs: 'oneCell' 
            });
          }
        } catch (error) {
          console.error(`Resim yüklenemedi (Satır ${rowIndex}):`, error);
        }
      }
    }

    if (displayedProducts.length > 0) {
      const totalRowIndex = displayedProducts.length + 2;
      const totalRow = worksheet.getRow(totalRowIndex);
      totalRow.height = 45;

      worksheet.mergeCells(`A${totalRowIndex}:H${totalRowIndex}`);
      const labelCell = worksheet.getCell(`A${totalRowIndex}`);
      labelCell.value = 'JEMI:';
      labelCell.font = { bold: true, size: 12, color: { argb: 'FF334155' } };
      labelCell.alignment = { vertical: 'middle', horizontal: 'right' };
      labelCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF8FAFC' } };

      const usdCell = worksheet.getCell(`J${totalRowIndex}`);
      usdCell.value = `$${grandTotalUsd.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
      usdCell.font = { bold: true, size: 13, color: { argb: 'FF0369A1' } };
      usdCell.alignment = { vertical: 'middle', horizontal: 'center' };
      usdCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF0F9FF' } };

      const tmtCell = worksheet.getCell(`K${totalRowIndex}`);
      tmtCell.value = `${grandTotalTmt.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} m`;
      tmtCell.font = { bold: true, size: 13, color: { argb: 'FF059669' } };
      tmtCell.alignment = { vertical: 'middle', horizontal: 'center' };
      tmtCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFECFDF5' } };

      totalRow.eachCell((cell) => {
        cell.border = { 
          top: { style: 'medium', color: { argb: 'FFCBD5E1' } }, 
          bottom: { style: 'medium', color: { argb: 'FFCBD5E1' } } 
        };
      });
    }

    const buffer = await workbook.xlsx.writeBuffer();
    saveAs(new Blob([buffer]), `${project.name}_Export.xlsx`);
  };     

  const handleMouseEnter = (e: React.MouseEvent, imageUrl: string) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setPreviewData({ url: imageUrl, top: rect.top + (rect.height / 2), left: rect.left - 72 });
  };

  return (
    <div className="space-y-8 pb-20 relative z-10 text-slate-900">
      
      {/* --- ÜST PANEL: KATEGORİLER VE KURLAR --- */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
        
        <div className="flex items-center p-1.5 bg-white/60 backdrop-blur-2xl rounded-3xl border border-white shadow-[0_4px_20px_rgba(0,0,0,0.03)] overflow-x-auto w-full lg:w-auto scrollbar-hide">
          {project.categories.map((category) => {
            const isActive = activeCategoryId === category.id;
            const isProtected = protectedCategories.includes(category.name);
            const isEditing = editingCategoryId === category.id;

            return (
              <div key={category.id} className="relative group/tab shrink-0 flex items-center">
                {isEditing ? (
                  <div className="flex items-center bg-white rounded-2xl shadow-md border border-slate-200 px-3 py-2 mx-1 animate-in zoom-in-95 duration-200">
                    <input 
                      autoFocus
                      value={editCategoryName}
                      onChange={(e) => setEditCategoryName(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleUpdateCat(category.id)}
                      className="bg-transparent text-sm font-bold text-slate-900 outline-none w-32 placeholder:text-slate-400"
                      placeholder="Bölüm ady..."
                    />
                    <div className="flex items-center gap-1 pl-2 border-l border-slate-100 ml-2">
                      <button onClick={() => handleUpdateCat(category.id)} className="text-white bg-blue-600 hover:bg-blue-700 p-1 rounded-lg transition-colors"><Check size={14} strokeWidth={3}/></button>
                      <button onClick={() => setEditingCategoryId(null)} className="text-slate-500 bg-slate-100 hover:bg-slate-200 p-1 rounded-lg transition-colors"><X size={14} strokeWidth={3}/></button>
                    </div>
                  </div>
                ) : (
                  <button 
                    onClick={() => setActiveCategoryId(category.id)} 
                    className={`relative px-6 py-2.5 rounded-2xl text-sm font-bold transition-all duration-300 ease-out whitespace-nowrap overflow-hidden
                      ${isActive 
                        ? "bg-white text-blue-600 shadow-sm border border-slate-100 pr-12" 
                        : "text-slate-500 hover:text-slate-900 hover:bg-white/50 border border-transparent"
                      }
                    `}
                  >
                    {category.name}
                    
                    {isActive && !isProtected && (
                      <div className="absolute right-1.5 top-1/2 -translate-y-1/2 flex items-center gap-1 bg-slate-50 border border-slate-100 p-1 rounded-xl opacity-0 translate-x-2 group-hover/tab:opacity-100 group-hover/tab:translate-x-0 transition-all duration-200 shadow-sm">
                        <div 
                          onClick={(e) => { e.stopPropagation(); setEditingCategoryId(category.id); setEditCategoryName(category.name); }} 
                          className="p-1 hover:bg-blue-50 rounded-lg transition-colors text-slate-400 hover:text-blue-600"
                          title="Adyny üýtget"
                        >
                          <Edit2 size={13} strokeWidth={2.5} />
                        </div>
                        <div 
                          onClick={(e) => { e.stopPropagation(); handleDeleteCat(category.id, category.name); }} 
                          className="p-1 hover:bg-rose-50 rounded-lg transition-colors text-slate-400 hover:text-rose-600"
                          title="Poz"
                        >
                          <Trash2 size={13} strokeWidth={2.5} />
                        </div>
                      </div>
                    )}
                  </button>
                )}
              </div>
            );
          })}
          
          <div className="ml-2 pl-2 border-l border-slate-200/50">
            <CreateCategoryModal projectId={project.id} />
          </div>
        </div>

        <div className="flex items-center gap-6 bg-white/60 backdrop-blur-2xl px-6 py-3 rounded-[24px] border border-white shadow-[0_4px_20px_rgba(0,0,0,0.03)] shrink-0">
           <div className="flex flex-col"><span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">USD</span><span className="font-bold text-slate-900 font-mono text-sm">{project.exchangeRate} m</span></div>
           <div className="w-px h-8 bg-slate-200/60"></div>
           <div className="flex flex-col"><span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">EUR</span><span className="font-bold text-slate-900 font-mono text-sm">{project.exchangeRateEur} m</span></div>
        </div>
      </div>

      {/* --- ANA TABLO ALANI --- */}
      <div className="bg-white/70 backdrop-blur-3xl rounded-[32px] border border-white shadow-xl shadow-slate-200/40 overflow-hidden flex flex-col">
        
        <div className="p-4 sm:p-6 border-b border-slate-100 flex flex-col xl:flex-row justify-between items-start xl:items-center gap-5 bg-white/40">
          <div className="shrink-0">
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">{activeCategory?.name}</h2>
            <p className="text-sm text-slate-500 mt-1 font-medium flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse shadow-[0_0_8px_rgba(59,130,246,0.6)]"></span>
              Jemi {displayedProducts.length} sany haryt
            </p>
          </div>
          
          <div className="flex-1 w-full max-w-2xl relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition-colors" size={18} />
            <input 
              type="text" 
              placeholder="Ady, markasy ýa-da ýurdy boýunça gözle..." 
              value={searchTerm} 
              onChange={(e) => setSearchTerm(e.target.value)} 
              className="w-full bg-white/80 border border-slate-200/60 text-slate-900 placeholder:text-slate-400 text-sm rounded-2xl pl-12 pr-10 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all shadow-sm" 
            />
            {searchTerm && <button onClick={() => setSearchTerm("")} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-900 bg-slate-100 p-1.5 rounded-full transition-colors"><FilterX size={14} /></button>}
          </div>
          
          <div className="flex items-center gap-3 w-full xl:w-auto">
            <div className="flex items-center bg-white border border-slate-200/60 rounded-2xl p-1 shadow-sm">
              <div className="px-3 border-r border-slate-100 text-slate-400 flex items-center gap-1.5">
                <Calculator size={14} /><span className="text-[10px] font-bold uppercase tracking-widest">Jemi:</span>
              </div>
              <div className="flex gap-1 px-1">
                {(["TMT", "USD", "EUR"] as const).map((curr) => (
                  <button 
                    key={curr} 
                    onClick={() => setTotalCurrency(curr)} 
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold font-mono transition-all duration-200 ${totalCurrency === curr ? "bg-slate-900 text-white shadow-md" : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"}`}
                  >
                    {curr === "USD" ? "$" : curr === "EUR" ? "€" : ""}{totals[curr.toLowerCase() as keyof typeof totals].toFixed(0)}{curr === "TMT" ? "m" : ""}
                  </button>
                ))}
              </div>
            </div>
            
            <button onClick={exportToExcel} className="flex items-center gap-2 bg-emerald-50 text-emerald-700 border border-emerald-200 px-5 py-3 rounded-2xl hover:bg-emerald-100 transition-all text-sm font-bold shrink-0 shadow-sm">
              <FileSpreadsheet size={18} strokeWidth={2.5} /> Excel
            </button>
            <CreateProductModal categoryId={activeCategoryId} projectName={project.name} />
          </div>
        </div>

        <div className="overflow-x-auto flex-1 scrollbar-hide">
          <table className="w-full text-sm text-left whitespace-nowrap min-w-[1000px]">
            <thead className="text-[11px] text-slate-500 uppercase bg-white/40 border-b border-slate-100 tracking-widest">
              <tr>
                <th className="px-6 py-5 font-bold w-12 text-center">NO</th>
                <th className="px-6 py-5 font-bold w-20 text-center">Surat</th>
                {activeCategory?.name === "Sargyt" && <th className="px-6 py-5 font-bold text-blue-600">Bölümi</th>}
                <th className="px-6 py-5 font-bold">Ady</th>
                <th className="px-6 py-5 font-bold">Markasy</th>
                <th className="px-6 py-5 font-bold">Ýurdy</th>
                <th className="px-6 py-5 font-bold text-right">Sany</th>
                <th className="px-6 py-5 font-bold text-right">Baha</th>
                <th className="px-6 py-5 font-bold text-right text-slate-900">Jemi (TMT)</th>
                <th className="px-6 py-5 font-bold text-center w-24">Sazlama</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-transparent">
              {displayedProducts.length === 0 ? (
                <tr>
                  <td colSpan={10} className="px-6 py-32 text-center">
                    <div className="inline-flex flex-col items-center justify-center text-slate-400">
                      <div className="bg-white p-6 rounded-full mb-4 border border-slate-100 shadow-sm">
                         <Search size={40} className="text-slate-300" strokeWidth={1.5} />
                      </div>
                      <p className="text-lg font-bold text-slate-600 tracking-tight">Gözlegiňize laýyk haryt tapylmady</p>
                      <p className="text-sm mt-1 opacity-80">Ýa-da bu bölüm heniz boş. Täze haryt goşuň.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                displayedProducts.map((product, index) => {
                  let tmtPrice = product.price; 
                  let symbol = "m";
                  if (product.currency === "USD") { tmtPrice = product.price * project.exchangeRate; symbol = "$"; } 
                  else if (product.currency === "EUR") { tmtPrice = product.price * project.exchangeRateEur; symbol = "€"; }
                  const jemiTmt = tmtPrice * product.quantity;

                  return (
                    <tr key={product.id} className={`hover:bg-white/80 transition-colors group ${isPending ? "opacity-50" : ""}`}>
                      <td className="px-6 py-4 text-center text-slate-400 font-mono text-xs font-bold">{index + 1}</td>
                      
                      <td className="px-6 py-3 text-center">
                          {product.imageUrl ? (
                            <img 
                              src={product.imageUrl} 
                              alt={product.name} 
                              onClick={() => setZoomedImageUrl(product.imageUrl)} 
                              onMouseEnter={(e) => handleMouseEnter(e, product.imageUrl!)} 
                              onMouseLeave={() => setPreviewData(null)} 
                              className="w-12 h-12 mx-auto rounded-[14px] object-cover border border-slate-200 shadow-sm cursor-pointer transition-all duration-300 hover:ring-4 hover:ring-blue-500/20 active:scale-95 bg-white" 
                            />
                          ) : (
                            <div className="w-12 h-12 mx-auto rounded-[14px] bg-slate-50 flex items-center justify-center border border-slate-200/60 text-slate-400 text-[9px] uppercase font-bold tracking-widest">Ýok</div>
                          )}
                      </td>
                      
                      {activeCategory?.name === "Sargyt" && (
                        <td className="px-6 py-4">
                          <span className="inline-flex items-center px-3 py-1.5 rounded-full text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-100">{product.categoryName}</span>
                        </td>
                      )}
                      
                      <td className="px-6 py-4 font-bold text-slate-900">{product.name}</td>
                      <td className="px-6 py-4 text-slate-500 font-medium">{product.brand || "—"}</td>
                      <td className="px-6 py-4 text-slate-500 font-medium">{product.country || "—"}</td>
                      
                      <td className="px-6 py-4 text-right">
                        <span className="text-slate-900 font-black tabular-nums">{product.quantity}</span>
                        <span className="text-slate-400 text-xs font-bold ml-1">{product.unit}</span>
                      </td>
                      
                      <td className="px-6 py-4 text-right font-bold text-slate-600 tabular-nums">{symbol}{product.price.toFixed(2)}</td>
                      <td className="px-6 py-4 text-right font-black text-slate-900 tabular-nums text-base">{jemiTmt.toFixed(2)}</td>
                      
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                          <EditProductModal product={product} projectName={project.name} />
                          <button onClick={() => handleDelete(product.id)} className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors" title="Sil"><Trash2 size={16} strokeWidth={2.5}/></button>
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
         
        {displayedProducts.length > 0 && (
          <div className="bg-gradient-to-r from-blue-50/80 to-indigo-50/80 border-t border-blue-100/50 p-6 flex flex-col sm:flex-row justify-end items-center gap-5">
            <div className="text-sm font-bold text-blue-900/40 uppercase tracking-widest flex items-center gap-2">
              Jemi
              <ArrowRight size={16} className="text-blue-900/20" />
            </div>
            <div className="flex items-end gap-1.5 bg-white px-6 py-4 rounded-[24px] shadow-lg shadow-blue-900/5 border border-white">
              <span className="text-xl font-black text-blue-600 font-mono mb-1">{totalCurrency === "USD" ? "$" : totalCurrency === "EUR" ? "€" : ""}</span>
              <span className="text-4xl font-black text-blue-900 font-mono leading-none tracking-tight">
                {totals[totalCurrency.toLowerCase() as keyof typeof totals].toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
              {totalCurrency === "TMT" && <span className="text-lg font-bold text-blue-600 mb-1 ml-1">m</span>}
            </div>
          </div>
        )}
      </div>

      {previewData && (
        <div 
          className="fixed z-[999] pointer-events-none" 
          style={{ top: `${previewData.top}px`, left: `${previewData.left}px`, transform: 'translate(-100%, -50%)' }}
        >
          <div className="animate-in fade-in zoom-in-[0.95] slide-in-from-right-8 duration-200 ease-out origin-right">
            <div className="bg-white/90 backdrop-blur-xl p-2 rounded-[32px] border border-slate-200 shadow-[0_20px_50px_rgba(0,0,0,0.15)] relative overflow-visible">
               <img src={previewData.url} alt="Preview" className="w-72 h-72 object-contain rounded-[24px] bg-slate-50" />
               <div className="absolute top-1/2 -right-2.5 -translate-y-1/2 w-5 h-5 bg-white rotate-45 border-r border-t border-slate-200 shadow-sm"></div>
            </div>
          </div>
        </div>
      )}

      {zoomedImageUrl && (
        <div className="fixed inset-0 bg-slate-900/60 z-[1000] backdrop-blur-md flex items-center justify-center p-4 cursor-zoom-out animate-in fade-in duration-300" onClick={() => setZoomedImageUrl(null)}>
          <div className="relative max-w-5xl max-h-[90vh] bg-transparent p-4 cursor-default animate-in zoom-in-95 duration-400" onClick={(e) => e.stopPropagation()}>
            <button onClick={() => setZoomedImageUrl(null)} className="absolute -top-5 -right-5 bg-white text-slate-900 border border-slate-200 p-3 rounded-full shadow-xl hover:bg-slate-50 hover:scale-110 transition-all z-10"><X size={24} strokeWidth={3} /></button>
            <img src={zoomedImageUrl} alt="Zoomed" className="w-auto h-auto max-w-full max-h-[85vh] rounded-[32px] object-contain shadow-[0_10px_50px_rgba(0,0,0,0.2)] bg-white" />
          </div>
        </div>
      )}
    </div>
  );
}