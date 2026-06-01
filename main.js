const { app, BrowserWindow } = require('electron');
const path = require('path');
const fs = require('fs');
const { fork } = require('child_process');

let mainWindow;
let serverProcess;

// 1. Veritabanını Kullanıcının Kendi Bilgisayarına (AppData) Çıkarıyoruz
function setupDatabase() {
  const userDataPath = app.getPath('userData'); // Örn: C:\Users\Musteri\AppData\Roaming\sargyt-sistemi
  const dbPath = path.join(userDataPath, 'dev.db');

  // Eğer müşterinin PC'sinde dev.db yoksa, kopyala (Varsa dokunma, eski siparişleri silinmesin)
  if (!fs.existsSync(dbPath)) {
    console.log("İlk kurulum: Veritabanı AppData klasörüne kopyalanıyor...");
    
    // app.asar.unpacked içinden temiz dev.db'yi alıyoruz
    const sourceDb = app.isPackaged
      ? path.join(process.resourcesPath, 'app.asar.unpacked', 'prisma', 'dev.db')
      : path.join(__dirname, 'prisma', 'dev.db');

    if (fs.existsSync(sourceDb)) {
      if (!fs.existsSync(userDataPath)) fs.mkdirSync(userDataPath, { recursive: true });
      fs.copyFileSync(sourceDb, dbPath);
    } else {
      console.error("KRİTİK HATA: Kaynak dev.db dosyası bulunamadı!");
    }
  }

  // 2. BÜYÜK SİHİR: Prisma'ya yeni adresi "Çevre Değişkeni" olarak zorla veriyoruz!
  // Next.js (server.js) başladığında Prisma sabit adresi değil, bu yeni adresi kullanacak.
  process.env.DATABASE_URL = `file:${dbPath}`;
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    icon: path.join(__dirname, 'icon.ico'), // Kendi iconunu kullanabilirsin
    autoHideMenuBar: true,
  });

  // Next.js sunucusunun kendine gelmesi için 2 saniye bekleyip arayüzü açıyoruz
  setTimeout(() => {
    mainWindow.loadURL('http://localhost:3000');
  }, 2000);
}

app.whenReady().then(() => {
  // Önce Veritabanı mimarisini kur!
  setupDatabase();

  // Sonra Next.js sunucusunu başlat (Env değişkenleri ile birlikte)
  // Dikkat: Standalone modunda server.js yolunu belirtiyoruz
  const serverPath = app.isPackaged 
    ? path.join(__dirname, 'server.js') 
    : path.join(__dirname, 'server.js');
    
  serverProcess = fork(serverPath, [], {
    env: { 
      ...process.env, 
      PORT: 3000, 
      NODE_ENV: 'production' 
    }
  });

  createWindow();
});

app.on('window-all-closed', () => {
  if (serverProcess) serverProcess.kill();
  app.quit();
});