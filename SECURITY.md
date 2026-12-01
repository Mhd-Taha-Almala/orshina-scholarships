# Security & Deployment Notes — Orshina Scholarships

1. **Static Front-End Architecture**: The application contains zero server-side code, database credentials, or authentication endpoints, eliminating SQL injection, credential leaks, or backend RCE risk.
2. **XSS & DOM Safety**: All UI rendering uses `textContent` and `document.createElement` rather than unsafe `innerHTML` string interpolation.
3. **Protocol Validation & Link Hardening**: External links validate `https://` protocol and use `rel="noopener noreferrer"`.
4. **Content Security Policy (CSP)**: Included in `index.html` to restrict script sources and prevent framing (`frame-ancestors 'none'`).
5. **Transport & DNS Security**: Always serve over `HTTPS` (TLS 1.2/1.3) via your host or CDN and enable registrar lock + 2FA on your domain account.
