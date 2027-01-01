# Institute demo
Needs Node.js 20 or newer.

    npm install
    npm run dev        # http://localhost:3000   (admin PIN: 1234)

Sample IDs: CERT2026001, CERT2026002, CERT2026003.

Phone QR test: copy .env.example to .env.local, set NEXT_PUBLIC_SITE_URL=http://<PC-LAN-IP>:3000,
keep both devices on the same Wi-Fi, restart the server. Only the three samples will open on the phone.
