# Zoomable Date Picker Demo

A Next.js demo of a React date picker with **year → month → day** zoom levels.

## Features

- **Header click** zooms out: day → month → year
- **Cell click** zooms in, or selects a day
- **Prev / next** arrows step by month, year, or decade
- Single-date selection (controlled or uncontrolled)
- Optional `minDate` / `maxDate`
- Today and selected highlighting

## Run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Component

```tsx
import { DatePicker } from "@/components/date-picker";

<DatePicker
  value={date}
  onChange={setDate}
  minDate={min}
  maxDate={max}
/>
```

Source: `src/components/date-picker/`.
