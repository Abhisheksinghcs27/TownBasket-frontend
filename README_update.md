# LocalKart Integration
The frontend is now configured to speak to the local backend using the newly created `api` service.

1. Added `app/services/api.ts` configured for the `http://localhost:3005/api/v1` base URL.
2. Created service files `authService.ts`, `productService.ts`, `shopService.ts`, and `cartService.ts` mapping precisely to the backend endpoints inside `Backend/src/modules/`.
3. Integrated backend auth via email and password into `app/auth/index.tsx` (switching away from the previous OTP flow because the backend relies on JWT/email based auth in `auth.validation.ts`).
4. Updated `AuthContext` to persist `token`.
5. Updated `CartContext` to utilize API synchronization whenever products are added/removed to carts.
6. Updated Home (`app/(tabs)/index.tsx`) and Product Details (`app/product/[id].tsx`) screens to natively fetch data from the API with dummy fallback!
