// Builds itch.io release packages for Happy Pixel Public (v1):
// 1. dist-itch/happy-pixel-public-web.zip (HTML5 browser upload for itch.io)
// 2. dist-itch/happy-pixel-public-windows.zip (standalone Windows .exe launcher + bundled www/)
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const root = process.cwd();
const outDir = path.join(root, 'dist-itch');
const webStage = path.join(outDir, 'web');
const winStage = path.join(outDir, 'windows');
const winWww = path.join(winStage, 'www');

fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(webStage, { recursive: true });
fs.mkdirSync(winWww, { recursive: true });

// Ensure latest web build exists
execFileSync(process.execPath, ['build.cjs'], { stdio: 'inherit' });

const webFiles = ['index.html', 'manifest.webmanifest', 'surat.json', 'sw.js'];
for (const f of webFiles) {
  fs.copyFileSync(path.join(root, f), path.join(webStage, f));
  fs.copyFileSync(path.join(root, f), path.join(winWww, f));
}
fs.cpSync(path.join(root, 'icons'), path.join(webStage, 'icons'), { recursive: true });
fs.cpSync(path.join(root, 'icons'), path.join(winWww, 'icons'), { recursive: true });
fs.mkdirSync(path.join(webStage, 'assets'), { recursive: true });
fs.mkdirSync(path.join(winWww, 'assets'), { recursive: true });
if (fs.existsSync(path.join(root, 'assets', 'home-bg.jpg'))) {
  fs.copyFileSync(path.join(root, 'assets', 'home-bg.jpg'), path.join(webStage, 'assets', 'home-bg.jpg'));
  fs.copyFileSync(path.join(root, 'assets', 'home-bg.jpg'), path.join(winWww, 'assets', 'home-bg.jpg'));
}

// Write native Windows C# launcher (zero external dependencies, TcpListener on 127.0.0.1 ephemeral port)
const launcherCs = String.raw`using System;
using System.Diagnostics;
using System.IO;
using System.Net;
using System.Net.Sockets;
using System.Text;
using System.Threading;
using System.Windows.Forms;

static class Program {
    static string wwwRoot;
    static volatile bool running = true;

    static string MimeType(string ext) {
        switch (ext.ToLowerInvariant()) {
            case ".html": return "text/html; charset=utf-8";
            case ".js": return "text/javascript; charset=utf-8";
            case ".css": return "text/css; charset=utf-8";
            case ".json": return "application/json; charset=utf-8";
            case ".webmanifest": return "application/manifest+json; charset=utf-8";
            case ".png": return "image/png";
            case ".jpg": case ".jpeg": return "image/jpeg";
            case ".ico": return "image/x-icon";
            case ".svg": return "image/svg+xml";
            case ".woff2": return "font/woff2";
            default: return "application/octet-stream";
        }
    }

    static void HandleClient(object obj) {
        TcpClient client = (TcpClient)obj;
        try {
            using (client)
            using (NetworkStream stream = client.GetStream()) {
                stream.ReadTimeout = 5000;
                byte[] buf = new byte[4096];
                int read = stream.Read(buf, 0, buf.Length);
                if (read <= 0) return;
                string req = Encoding.ASCII.GetString(buf, 0, read);
                string[] first = req.Split(new[] { "\r\n", "\n" }, StringSplitOptions.None)[0].Split(' ');
                if (first.Length < 2) return;
                string method = first[0];
                string rawPath = Uri.UnescapeDataString(first[1].Split('?')[0]);
                if (rawPath == "/" || rawPath == "") rawPath = "/index.html";
                string rel = rawPath.TrimStart('/').Replace('/', Path.DirectorySeparatorChar);
                string full = Path.GetFullPath(Path.Combine(wwwRoot, rel));
                if (!full.StartsWith(wwwRoot, StringComparison.OrdinalIgnoreCase) || !File.Exists(full)) {
                    byte[] nf = Encoding.UTF8.GetBytes("Not found");
                    string hdr = "HTTP/1.1 404 Not Found\r\nContent-Type: text/plain\r\nContent-Length: " + nf.Length + "\r\nConnection: close\r\n\r\n";
                    byte[] hb = Encoding.ASCII.GetBytes(hdr);
                    stream.Write(hb, 0, hb.Length);
                    if (method != "HEAD") stream.Write(nf, 0, nf.Length);
                    return;
                }
                byte[] body = File.ReadAllBytes(full);
                string mime = MimeType(Path.GetExtension(full));
                string okHdr = "HTTP/1.1 200 OK\r\nContent-Type: " + mime + "\r\nCache-Control: no-store\r\nContent-Length: " + body.Length + "\r\nConnection: close\r\n\r\n";
                byte[] ohb = Encoding.ASCII.GetBytes(okHdr);
                stream.Write(ohb, 0, ohb.Length);
                if (method != "HEAD") stream.Write(body, 0, body.Length);
            }
        } catch { }
    }

    static string FindAppBrowser() {
        string[] candidates = new[] {
            Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86), @"Microsoft\Edge\Application\msedge.exe"),
            Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles), @"Microsoft\Edge\Application\msedge.exe"),
            Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles), @"Google\Chrome\Application\chrome.exe"),
            Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86), @"Google\Chrome\Application\chrome.exe"),
            Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), @"Google\Chrome\Application\chrome.exe")
        };
        foreach (string c in candidates) {
            if (File.Exists(c)) return c;
        }
        return null;
    }

    [STAThread]
    static void Main() {
        string baseDir = AppDomain.CurrentDomain.BaseDirectory;
        wwwRoot = Path.GetFullPath(Path.Combine(baseDir, "www"));
        if (!Directory.Exists(wwwRoot)) {
            MessageBox.Show("Folder 'www' tidak ditemukan di samping HappyPixelPublic.exe.\nPastikan semua file hasil ekstrak berada dalam satu folder.", "Happy Pixel Public", MessageBoxButtons.OK, MessageBoxIcon.Error);
            return;
        }
        TcpListener listener = new TcpListener(IPAddress.Loopback, 0);
        listener.Start();
        int port = ((IPEndPoint)listener.LocalEndpoint).Port;
        string url = "http://127.0.0.1:" + port + "/";

        Thread serverThread = new Thread(() => {
            while (running) {
                try {
                    TcpClient client = listener.AcceptTcpClient();
                    ThreadPool.QueueUserWorkItem(HandleClient, client);
                } catch {
                    if (!running) break;
                }
            }
        });
        serverThread.IsBackground = true;
        serverThread.Start();

        try {
            string browser = FindAppBrowser();
            if (browser != null) {
                string profileDir = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "HappyPixelPublic");
                Directory.CreateDirectory(profileDir);
                ProcessStartInfo psi = new ProcessStartInfo {
                    FileName = browser,
                    Arguments = "--app=\"" + url + "\" --window-size=1280,720 --user-data-dir=\"" + profileDir + "\" --no-first-run --disable-features=TranslateUI",
                    UseShellExecute = false
                };
                Process proc = Process.Start(psi);
                if (proc != null) {
                    proc.WaitForExit();
                } else {
                    MessageBox.Show("Game berjalan di " + url + "\nKlik OK untuk menutup server.", "Happy Pixel Public");
                }
            } else {
                Process.Start(new ProcessStartInfo { FileName = url, UseShellExecute = true });
                MessageBox.Show("Happy Pixel Public telah dibuka di browser default kamu.\n\nBiarkan jendela ini terbuka selama bermain, lalu klik OK untuk menutup game.", "Happy Pixel Public", MessageBoxButtons.OK, MessageBoxIcon.Information);
            }
        } catch (Exception ex) {
            MessageBox.Show("Gagal membuka game: " + ex.Message, "Happy Pixel Public", MessageBoxButtons.OK, MessageBoxIcon.Error);
        } finally {
            running = false;
            try { listener.Stop(); } catch { }
        }
    }
}
`;

const csPath = path.join(outDir, 'Launcher.cs');
const exePath = path.join(winStage, 'HappyPixelPublic.exe');
fs.writeFileSync(csPath, launcherCs, 'utf8');

const cscPath = 'C:\\Windows\\Microsoft.NET\\Framework64\\v4.0.30319\\csc.exe';
if (!fs.existsSync(cscPath)) throw new Error('csc.exe not found at ' + cscPath);

execFileSync(cscPath, [
  '/nologo',
  '/target:winexe',
  '/optimize+',
  '/r:System.Windows.Forms.dll',
  '/out:' + exePath,
  csPath
], { stdio: 'inherit' });

fs.writeFileSync(path.join(winStage, 'Baca Saya (Cara Main).txt'), [
  'Happy Pixel Public (v1) - Edisi Windows',
  '========================================',
  '',
  'Cara main:',
  '1. Ekstrak seluruh isi ZIP ini ke satu folder.',
  '2. Jalankan HappyPixelPublic.exe.',
  '3. Progres kotamu tersimpan otomatis di komputer ini.',
  '   (Kamu juga bisa Unduh/Muat progres JSON dari menu Pengaturan.)',
  '',
  'Catatan:',
  '- Pastikan folder "www" tetap berada satu folder dengan HappyPixelPublic.exe.',
  '- Versi ini menggunakan penyimpanan lokal terpisah dari versi browser.'
].join('\r\n'), 'utf8');

const webZip = path.join(outDir, 'happy-pixel-public-web.zip');
const winZip = path.join(outDir, 'happy-pixel-public-windows.zip');

// Compress using PowerShell Compress-Archive (preserves root layout for itch.io HTML5 & Windows)
execFileSync('powershell.exe', [
  '-NoProfile', '-Command',
  `Compress-Archive -Path '${webStage}\\*' -DestinationPath '${webZip}' -Force; Compress-Archive -Path '${winStage}\\*' -DestinationPath '${winZip}' -Force`
], { stdio: 'inherit' });

const kb = f => Math.round(fs.statSync(f).size / 1024) + ' KiB';
console.log('ITCH WEB ZIP:', webZip, '(' + kb(webZip) + ')');
console.log('ITCH WIN ZIP:', winZip, '(' + kb(winZip) + ')');
console.log('WIN EXE SIZE:', exePath, '(' + kb(exePath) + ')');
