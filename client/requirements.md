## Packages
framer-motion | Page animations and sophisticated transitions
react-leaflet | Interactive maps for real-time truck tracking
leaflet | Underlying map engine for react-leaflet
clsx | Utility for constructing className strings conditionally
tailwind-merge | Utility to intuitively merge Tailwind classes

## Notes
WebSocket connects to /ws for real-time location and status updates.
Using Leaflet for premium map displays without needing immediate API keys (uses OpenStreetMap tiles).
Authentication relies on Replit Auth (`useAuth` hook).
The UI is mobile-first with large touch targets for truck drivers, and high-contrast luxury styling (Black/Gold palette).
Translations are handled via a lightweight custom context.
