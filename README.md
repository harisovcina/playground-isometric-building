# Isometric Building Floor Stacker

A scroll-driven isometric building visualization with interactive floor navigation. Built for real estate project websites.

## Features

- **Scroll-driven construction**: Building floors appear one by one as user scrolls
- **Bidirectional timeline**: Scroll up/down to construct/deconstruct
- **Floor pill navigation**: Click any floor to animate directly to it
- **Active floor detail panel**: Shows unit count, size, availability
- **Smooth GSAP animations**: Uses ScrollTrigger for buttery scroll sync

## Tech Stack

- Next.js 15
- React 18
- TypeScript
- Tailwind CSS
- GSAP with ScrollTrigger & ScrollToPlugin

## Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view it in the browser.

## Build

```bash
npm run build
npm start
```

## Customization

### Floor data
Edit the `floors` array in `components/isometric-building.tsx` to match your building.

### Floor plan shape
The `FloorPlan` component uses SVG. Edit the main path for different footprints.

### Isometric angle
Adjust the building container transform to change perspective.

## Notes

- Works best on desktop
- Floor thickness is faked with CSS 3D transforms
- For true 3D with shadows, consider upgrading to React Three Fiber
