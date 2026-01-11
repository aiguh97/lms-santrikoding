# Debug - Halaman localhost:3000 menampilkan login di tempat landing page

## Masalah
Halaman localhost:3000 menampilkan login page padahal seharusnya landing page.

## Penyebab
Kemungkinan ada cache di browser atau Next.js build cache yang masih menampilkan halaman lama.

## Solusi Lengkap

### Step 1: Stop Dev Server
- Buka terminal di folder `frontend`
- Tekan `Ctrl+C` untuk stop running dev server

### Step 2: Clean Build Cache
```bash
cd frontend
rm -rf .next
rm -rf node_modules
npm cache clean --force
```

### Step 3: Reinstall Dependencies
```bash
npm install
```

### Step 4: Start Fresh
```bash
npm run dev
```

### Step 5: Hard Refresh Browser
1. Buka browser DevTools (F12 atau Cmd+Option+I)
2. Klik kanan di refresh button
3. Pilih "Empty cache and hard refresh"
4. Atau tekan Ctrl+Shift+R (Windows) / Cmd+Shift+R (Mac)

### Step 6: Verify
- Halaman localhost:3000 seharusnya menampilkan landing page
- File yang dimuat ada di `/app/page.tsx`

## Jika Masih Ada Masalah

### Option 1: Check halaman specific
- Login page: http://localhost:3000/auth/login
- Register page: http://localhost:3000/auth/register
- Explore: http://localhost:3000/explore

### Option 2: Disable browser extensions
Beberapa browser extensions bisa interfere dengan routing. Coba:
1. Disable semua extensions
2. Refresh halaman
3. Check apakah landing page muncul

### Option 3: Incognito mode
Buka halaman di incognito/private mode:
- Bisa elimin browser cache sepenuhnya
- Lihat apakah landing page muncul

### Option 4: Different browser
Coba di browser lain (Chrome, Firefox, Safari) untuk verify issue tidak specific ke browser

## Verification Checklist

- [ ] Dev server sudah di-stop
- [ ] Folder `.next` dihapus
- [ ] npm install sudah selesai
- [ ] Dev server sudah dijalankan ulang
- [ ] Browser cache sudah dihapus
- [ ] Hard refresh sudah dilakukan (Ctrl+Shift+R)
- [ ] Halaman localhost:3000 menampilkan landing page

## Expected Output

Landing page dengan:
- Header dengan logo "SK SANTRIKODING" dan menu BELAJAR/KOMUNITAS/DEVELOPER
- Hero section dengan title "SANTRI KODING" (KODING dalam red)
- Search bar di bawah hero
- Features section dengan 6 cards
- Statistics section dengan 4 stats
- E-BOOK POPULER section dengan 3 course cards gradient
- Technology section dengan red background
- CTA section dan Footer
