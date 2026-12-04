# Frontend integration

This workspace contains the shared API client and the signed-in notification centre. Feature components should use the API client rather than creating separate Axios instances. The API base URL is read from `VITE_API_URL`, and credentialed requests carry the HTTP-only session cookie.
