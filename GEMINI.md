# Heritage | Family History Archive

A Next.js application designed to preserve family memories and history across generations. It allows users to manage a family archive of individuals, their life stories, vital statistics, relationships, and personal photo albums.

## Project Overview
- **Purpose**: A digital archive for family history and photo albums.
- **Main Technologies**:
  - **Framework**: Next.js 16 (App Router)
  - **Library**: React 19
  - **Styling**: Tailwind CSS 4
  - **Language**: TypeScript
  - **State Management**: Custom hook (`useFamilyData`) utilizing `localStorage` for data persistence.
- **Architecture**:
  - **Data Model**: Defined in `src/types/index.ts`, centering on `Person` and `Relationship` entities.
  - **Persistence**: Data is persisted in the browser's `localStorage` under the key `family_history_data`.
  - **Aesthetics**: A "Heritage" theme featuring warm tones, serif typography for headings, and a clean, responsive layout.

## Building and Running
- **Development**: `npm run dev` (Starts the application on [http://localhost:3000](http://localhost:3000)).
- **Build**: `npm run build` (Creates a production-ready build).
- **Production Start**: `npm run start` (Starts the production server).
- **Linting**: `npm run lint` (Runs ESLint).

## Development Conventions
- **Routing**: Uses Next.js App Router for all pages.
- **Client/Server Components**: Most pages and interactive components are client-side (`'use client'`) to facilitate `localStorage` interaction and dynamic UI updates.
- **Data Fetching**: Performed via the `useFamilyData` hook, which provides methods for retrieving, adding, and updating family members and their relationships.
- **Image Handling**: Configured in `next.config.ts` to allow remote images from any hostname (`**`).
- **Styling**: Tailwind CSS 4 with custom theme extensions defined in `src/app/globals.css`.
- **Naming**: PascalCase for components, camelCase for variables and functions.

## Key Directories
- `src/app`: Page routes and layouts.
- `src/components`: UI components (`ui`, `layout`).
- `src/hooks`: Custom hooks for data management.
- `src/types`: TypeScript interfaces and types.
- `src/data`: Initial mock data for the application.
