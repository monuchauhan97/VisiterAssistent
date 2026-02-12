# Frontend

Production-ready Next.js application with TypeScript, Tailwind CSS, Axios, and JWT-based authentication.

## Tech Stack

- **Framework:** Next.js 14 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **API:** Axios
- **Auth:** JWT via AuthContext

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Copy environment variables:
   ```bash
   cp .env.example .env.local
   ```

3. Update `.env.local` with your API URL (default: `http://localhost:3000/api`)

4. Run development server:
   ```bash
   npm run dev
   ```

   The app runs on `http://localhost:3001` (avoids conflict with backend on 3000). Ensure your backend CORS allows `http://localhost:3001`.

## Project Structure

```
src/
├── app/              # App Router (pages, layout)
├── components/       # Reusable UI components
├── contexts/         # React contexts (Auth)
├── hooks/            # Custom hooks
├── lib/              # Utilities, env config
├── services/         # API service layer (Axios)
│   └── api/          # Axios client, interceptors
└── types/            # TypeScript types
```

## Usage

### Auth

Wrap your app with `AuthProvider` (already in `layout.tsx`), then use `useAuth()`:

```tsx
'use client';

import { useAuth } from '@/hooks';

export function MyComponent() {
  const { user, login, logout, isAuthenticated } = useAuth();

  const handleLogin = async () => {
    await login({ email: 'user@example.com', password: 'password' });
  };

  return (
    <div>
      {isAuthenticated ? (
        <button onClick={logout}>Logout {user?.email}</button>
      ) : (
        <button onClick={handleLogin}>Login</button>
      )}
    </div>
  );
}
```

### API Calls

Use the `apiClient` for authenticated requests. The JWT is automatically attached via interceptors:

```tsx
import { apiClient } from '@/services';

const { data } = await apiClient.get('/buildings');
```

## Scripts

- `npm run dev` – Development server
- `npm run build` – Production build
- `npm run start` – Start production server
- `npm run lint` – Run ESLint
