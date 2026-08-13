# Gig Planning Kanban Board

A desktop-first Next.js app for planning live shows with a polished kanban board experience.

## Features

- Four columns labeled Column 1-4
- Drag-and-drop task cards between columns
- Inline editing for band and venue details
- Editable subtasks with checkboxes and strike-through styling
- Date-based sorting and priority badges
- Light/dark theme toggle with a warm amber visual system
- Local persistence with `localStorage`
- Seeded example tasks so the board is visible immediately

## Run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Tech stack

- Next.js 16 for the app framework and routing
- React 19 for UI components and state management
- TypeScript for type safety
- Tailwind CSS 4 for styling
- ESLint with `eslint-config-next` for linting
- Local browser storage via `localStorage` for persistence
