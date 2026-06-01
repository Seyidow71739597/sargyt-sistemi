// src/app/api/images/[...path]/route.ts
export const dynamic = "force-dynamic"; // Tüneli hep açık tut

import { NextResponse } from 'next/server';
import { readFile } from 'fs/promises';
import path from 'path';

// BÜYÜK SİHİR: params artık bir Promise olarak tanımlandı!
export async function GET(req: Request, { params }: { params: Promise<{ path: string[] }> }) {
  try {
    // 1. Önce URL'den gelen o Promise'i çözüp bekliyoruz
    const resolvedParams = await params;

    // 2. Şimdi çözülmüş yolu (path) kullanıp fiziksel dosyayı buluyoruz
    const filePath = path.join(process.cwd(), 'public', 'uploads', ...resolvedParams.path);
    const buffer = await readFile(filePath);

    // 3. Dosyanın uzantısını bulup tipini belirliyoruz
    const ext = path.extname(filePath).toLowerCase();
    let mimeType = 'image/jpeg';
    if (ext === '.png') mimeType = 'image/png';
    else if (ext === '.gif') mimeType = 'image/gif';
    else if (ext === '.webp') mimeType = 'image/webp';
    else if (ext === '.svg') mimeType = 'image/svg+xml';

    // 4. Resmi önbelleksiz (Cache yok) olarak doğrudan ekrana fırlatıyoruz!
    return new NextResponse(buffer, {
      headers: {
        'Content-Type': mimeType,
        'Cache-Control': 'no-store, max-age=0',
      },
    });
  } catch (error) {
    return new NextResponse('Resim tapylmady', { status: 404 });
  }
}