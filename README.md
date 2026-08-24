# Atlas Tracking Logistics

GitHub/Vercel-ready Next.js + Supabase starter for a logistics tracking platform.

## Included
- Professional responsive homepage
- Login/register UI with Supabase Auth
- Customer dashboard
- Shipment creation
- Order-linked tracking number generation
- Shipping price input
- Public tracking page
- Admin dashboard
- Manual location/status tracking updates

## Deploy
1. Upload this folder's contents to a GitHub repository.
2. Import the repository into Vercel.
3. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in Vercel.
4. Use the database already created in your Supabase project.


## V2 UI
Includes Motion-based page transitions, animated card reveals, hover micro-interactions, branded loading states, and reduced-motion accessibility behavior.


## Final UI layer
The project includes reusable animated section reveals, live tracking status pulses, interactive surfaces, and a shipment timeline styling layer. Existing Supabase/backend structures are preserved.


## Build fix
The `/track` route now wraps the `useSearchParams()` client UI in a React Suspense boundary for Next.js production builds.


## Atlas Tracking
U.S.-based logistics branding with USD pricing, U.S. location examples, and an expanded role-protected admin operations dashboard. Existing Supabase table structures are preserved.


## Admin authorization fix
Run `supabase/admin_setup.sql` once in Supabase SQL Editor. The Admin Dashboard and Navbar now use the `is_admin()` RPC, which avoids relying on browser-side reads of the protected `profiles` table.


## Authentication session fix
Added Next.js middleware to refresh Supabase cookie sessions across navigation and hardened login/admin session handling.
