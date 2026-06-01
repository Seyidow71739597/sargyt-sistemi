"use server"

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { createClient } from "@supabase/supabase-js";

// --- SUPABASE BAĞLANTISI ---
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const supabase = createClient(supabaseUrl, supabaseKey);

export async function createProject(formData: FormData) {
  const name = formData.get("name") as string;
  const exchangeRate = parseFloat(formData.get("exchangeRate") as string);
  const exchangeRateEur = parseFloat(formData.get("exchangeRateEur") as string) || 21.5;

  if (!name) return;

  await prisma.project.create({
    data: { 
      name, 
      exchangeRate: exchangeRate || 19.5,
      exchangeRateEur,
      categories: {
        create: [
          { name: "Sargyt" },
          { name: "Nusga Sargytlar" },
          { name: "Santehnika" },
          { name: "Elektrik Harytlary" },
        ]
      }
    }
  });
  revalidatePath("/");
}

export async function createProduct(formData: FormData) {
  const name = formData.get("name") as string;
  const brand = formData.get("brand") as string;
  const unit = formData.get("unit") as string;
  const country = formData.get("country") as string;
  const quantity = parseFloat(formData.get("quantity") as string) || 1;
  const price = parseFloat(formData.get("price") as string) || 0;
  const currency = formData.get("currency") as string;
  const url = formData.get("url") as string;
  const categoryId = formData.get("categoryId") as string;
  
  const imageUrl = formData.get("imageUrl") as string | null; 

  if (!name || !categoryId) return;

  await prisma.product.create({
    data: {
      name, brand: brand || null, unit: unit || null, country: country || null,
      quantity, price, currency, url: url || null, imageUrl: imageUrl || null, categoryId,
    }
  });

  revalidatePath("/", "layout"); 
}

export async function updateProjectRates(formData: FormData) {
  const id = formData.get("projectId") as string;
  const name = formData.get("name") as string;
  const exchangeRate = parseFloat(formData.get("exchangeRate") as string);
  const exchangeRateEur = parseFloat(formData.get("exchangeRateEur") as string);

  await prisma.project.update({
    where: { id },
    data: { name, exchangeRate, exchangeRateEur },
  });
  revalidatePath(`/projects/${id}`);
  revalidatePath("/");
}

export async function deleteProduct(id: string) {
  if (!id) return;
  await prisma.product.delete({ where: { id } });
  revalidatePath("/", "layout");
}

export async function updateProduct(formData: FormData) {
  const id = formData.get("id") as string;
  const name = formData.get("name") as string;
  const brand = formData.get("brand") as string;
  const unit = formData.get("unit") as string;
  const country = formData.get("country") as string;
  const quantity = parseFloat(formData.get("quantity") as string) || 1;
  const price = parseFloat(formData.get("price") as string) || 0;
  const currency = formData.get("currency") as string;
  const url = formData.get("url") as string;
  
  const imageUrl = formData.get("imageUrl") as string | null;

  if (!id || !name) return;

  await prisma.product.update({
    where: { id },
    data: {
      name, brand: brand || null, unit: unit || null, country: country || null,
      quantity, price, currency, url: url || null,
      ...(imageUrl && { imageUrl }), 
    }
  });

  revalidatePath("/", "layout");
}

export async function createCategory(formData: FormData) {
  const name = formData.get("name") as string;
  const projectId = formData.get("projectId") as string;
  if (!name || !projectId) return;
  await prisma.category.create({ data: { name, projectId } });
  revalidatePath("/", "layout");
}

export async function deleteCategory(id: string) {
  if (!id) return;
  await prisma.category.delete({ where: { id } });
  revalidatePath("/", "layout");
}

export async function updateCategory(formData: FormData) {
  const id = formData.get("id") as string;
  const name = formData.get("name") as string;
  if (!id || !name) return;
  await prisma.category.update({ where: { id }, data: { name } });
  revalidatePath("/", "layout");
}

export async function deleteProject(id: string, projectName: string) {
  // Veritabanı silme kodu
  await prisma.project.delete({ where: { id } });
  // NOT: Vercel'de çökme yapmaması için lokal klasör silme kodlarını (fs.rm) tamamen kaldırdık.
  revalidatePath("/");
}

// --- YENİ BULUT (SUPABASE) RESİM YÜKLEME MOTORU ---
export async function uploadImageAction(formData: FormData) {
  try {
    const file = formData.get('file') as File | null;
    const externalUrl = formData.get('externalUrl') as string | null;
    const projectName = formData.get('projectName') as string | null;
    const productName = formData.get('productName') as string | null;

    if ((!file && !externalUrl) || !projectName) {
      return { success: false, error: "Dosya, Link veya Proje adı eksik" };
    }

    const safeProjectName = projectName.replace(/[^a-zA-Z0-9çğıöşüÇĞİÖŞÜ ]/g, '_').trim();
    let buffer: Buffer;
    let extension = '.jpg';
    let mimeType = 'image/jpeg';

    if (file) {
      // SENARYO 1: Bilgisayardan yüklenen dosya
      const bytes = await file.arrayBuffer();
      buffer = Buffer.from(bytes);
      extension = file.name ? file.name.substring(file.name.lastIndexOf('.')) : '.jpg';
      mimeType = file.type || 'image/jpeg';
    } else if (externalUrl) {
      // SENARYO 2: İnternetten (Google'dan) sürüklenen link
      const response = await fetch(externalUrl);
      if (!response.ok) throw new Error("İnternetten resim indirilemedi.");
      
      const arrayBuffer = await response.arrayBuffer();
      buffer = Buffer.from(arrayBuffer);
      
      const contentType = response.headers.get("content-type") || "";
      mimeType = contentType;
      if (contentType.includes("png")) extension = ".png";
      else if (contentType.includes("webp")) extension = ".webp";
      else if (contentType.includes("gif")) extension = ".gif";
      else extension = ".jpg";
    } else {
      return { success: false, error: "Geçerli bir görsel bulunamadı" };
    }

    // Dosya adını güvenli hale getir
    let finalFileName = "";
    if (productName && productName.trim() !== "") {
        const safeProductName = productName.replace(/[^a-zA-Z0-9çğıöşüÇĞİÖŞÜ]/g, '_').trim();
        finalFileName = `${safeProjectName}/${safeProductName}_${Date.now()}${extension}`;
    } else {
        finalFileName = `${safeProjectName}/${Date.now()}-image${extension}`;
    }

    // 1. Resmi doğrudan Supabase'in "sargyt-images" klasörüne fırlat (Upsert: false üzerine yazmayı engeller)
    const { data, error } = await supabase.storage
      .from('sargyt-images')
      .upload(finalFileName, buffer, {
        contentType: mimeType,
        upsert: false
      });

    if (error) {
       console.error("Supabase Storage Hatası:", error);
       throw error;
    }

    // 2. Yüklenen resmin herkese açık (Public) internet linkini al
    const { data: publicUrlData } = supabase.storage
      .from('sargyt-images')
      .getPublicUrl(finalFileName);

    // 3. Bu tam internet URL'sini veritabanına kaydetmesi için geri döndür
    return { success: true, url: publicUrlData.publicUrl };

  } catch (error: any) {
    console.error("Resim buluta yüklenme hatası:", error);
    return { success: false, error: error.message };
  }
}