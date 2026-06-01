Set WshShell = CreateObject("WScript.Shell")

' Scriptin bulunduğu klasörü çalışma dizini olarak ayarla
strPath = CreateObject("Scripting.FileSystemObject").GetParentFolderName(WScript.ScriptFullName)
WshShell.CurrentDirectory = strPath

' 1. BAT dosyasını SİFİR (0) yani tamamen görünmez olarak çalıştır!
WshShell.Run chr(34) & strPath & "\start.bat" & chr(34), 0, False

' 2. Sunucunun uyanması için 3 saniye bekle
WScript.Sleep 3000

' 3. Tarayıcıyı otomatik aç
WshShell.Run "http://localhost:3000"

Set WshShell = Nothing