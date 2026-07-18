---
name: Lumina Velocity
colors:
  surface: '#faf8ff'
  surface-dim: '#d9d9e5'
  surface-bright: '#faf8ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f3f3fe'
  surface-container: '#ededf9'
  surface-container-high: '#e7e7f3'
  surface-container-highest: '#e1e2ed'
  on-surface: '#191b23'
  on-surface-variant: '#434655'
  inverse-surface: '#2e3039'
  inverse-on-surface: '#f0f0fb'
  outline: '#737686'
  outline-variant: '#c3c6d7'
  surface-tint: '#0053db'
  primary: '#004ac6'
  on-primary: '#ffffff'
  primary-container: '#2563eb'
  on-primary-container: '#eeefff'
  inverse-primary: '#b4c5ff'
  secondary: '#0058be'
  on-secondary: '#ffffff'
  secondary-container: '#2170e4'
  on-secondary-container: '#fefcff'
  tertiary: '#4338d9'
  on-tertiary: '#ffffff'
  tertiary-container: '#5d55f3'
  on-tertiary-container: '#f2eeff'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#dbe1ff'
  primary-fixed-dim: '#b4c5ff'
  on-primary-fixed: '#00174b'
  on-primary-fixed-variant: '#003ea8'
  secondary-fixed: '#d8e2ff'
  secondary-fixed-dim: '#adc6ff'
  on-secondary-fixed: '#001a42'
  on-secondary-fixed-variant: '#004395'
  tertiary-fixed: '#e2dfff'
  tertiary-fixed-dim: '#c3c0ff'
  on-tertiary-fixed: '#0f0069'
  on-tertiary-fixed-variant: '#3323cc'
  background: '#faf8ff'
  on-background: '#191b23'
  surface-variant: '#e1e2ed'
typography:
  display-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 56px
    letterSpacing: -0.02em
  display-lg-mobile:
    fontFamily: Plus Jakarta Sans
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
    letterSpacing: -0.02em
  headline-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.01em
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  label-caps:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.05em
  number-xl:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '500'
    lineHeight: 40px
    letterSpacing: -0.01em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  base: 4px
  xs: 8px
  sm: 16px
  md: 24px
  lg: 40px
  xl: 64px
  container-max: 1280px
  gutter: 24px
---

## Brand & Style
The design system embodies an intelligent, premium, and trusted travel operating system. It leverages a high-end **Apple-inspired Minimalism** infused with **Glassmorphism** to create a sense of depth and technological sophistication. The aesthetic focuses on clarity, utilizing expansive white space to reduce cognitive load while managing complex travel data. 

The emotional response is one of calm confidence—positioning the AI not just as a tool, but as a concierge. Gradient accents in indigo and purple provide a "digital soul" to the interface, signaling AI activity and premium status without breaking the clean, professional foundation.

## Colors
The palette is rooted in a spectrum of trustworthy blues and sophisticated indigos. 
- **Primary & Secondary Blues:** Used for core actions, brand identifiers, and active states.
- **Indigo & Purple:** Reserved for AI-driven insights, premium features, and subtle gradient backgrounds to denote "intelligence."
- **Backgrounds:** A crisp `#F8FAFC` provides a softer-than-white canvas that reduces glare, while `#0F172A` is used for high-contrast immersive moments or dark-mode overlays.
- **Glass Effects:** Surfaces use white with 60-80% opacity combined with a heavy background blur (20px+) to maintain legibility.

## Typography
The system uses a triple-font approach to balance personality with utility. 
- **Headings:** Plus Jakarta Sans (substituted for Poppins for a more modern, premium geometric feel) handles all major titles with tight tracking and bold weights.
- **Body:** Inter provides maximum legibility for travel itineraries, logistics, and AI chat logs.
- **Numbers:** Tabular figures from Inter are used for flight times, prices, and coordinates to ensure vertical alignment in data-heavy views.
- **Hierarchy:** Maintain high contrast between headlines and body text. Use `label-caps` for small metadata like "GATE" or "FLIGHT STATUS."

## Layout & Spacing
The layout follows a **fluid grid** model with generous outer margins to evoke a "luxury editorial" feel. 
- **Desktop:** 12-column grid with 24px gutters. Use wide 64px+ side margins to keep content centered and breathable.
- **Tablet:** 8-column grid with 20px gutters. 
- **Mobile:** 4-column grid with 16px gutters.
- **Rhythm:** All spacing must be multiples of 4px. Use `lg` (40px) or `xl` (64px) spacing between major sections (e.g., separating the Map from the Itinerary) to maintain the minimalist aesthetic.

## Elevation & Depth
Depth is created through **Glassmorphism** and **Ambient Shadows** rather than traditional solid layering.
- **Level 1 (Base):** Subtle 1px inner border (white, 10% opacity) on cards to catch the light.
- **Level 2 (Floating Cards):** Background blur (24px) with a soft, diffused shadow: `0 10px 30px -10px rgba(15, 23, 42, 0.1)`.
- **Level 3 (Modals/AI Agent):** High-intensity blur (40px) with a dual shadow system—one broad soft shadow and one tight "contact" shadow to simulate the element floating 32px above the surface.
- **Gradients:** Use mesh gradients behind glass layers to create a sense of movement and "active" intelligence.

## Shapes
The shape language is defined by oversized, friendly corner radii.
- **Main Cards:** A consistent 24px radius (`rounded-xl` equivalent) is used for all travel containers (Hotel cards, Map overlays).
- **Interactive Elements:** Buttons and input fields use a slightly tighter 12px radius to differentiate them from static containers.
- **Floating Nav:** Uses a fully rounded (pill-shaped) silhouette to emphasize its mobile-first, "touchable" nature.

## Components
- **Floating Navigation:** A bottom-docked or top-centered pill containing primary actions. High background blur (30px) and a subtle gradient border.
- **AI Agent Status:** Small, pulsing circular indicators using the Purple-to-Indigo gradient. When expanded, these show a waveform animation.
- **Travel Cards (Flight/Hotel):** Use a "Split Glass" design—the top half (image) is sharp, the bottom half (info) is semi-transparent glass. Use `number-xl` for prices and times.
- **Buttons:** 
  - *Primary:* Solid Primary Blue with a subtle top-to-bottom gradient. 
  - *Secondary:* Glass-fill with a 1px white border.
- **Animated Progress Bars:** Thin (4px) bars using a linear gradient transition from Secondary Blue to Purple Accent, moving horizontally to indicate "AI Thinking" or "Booking in Progress."
- **Modern Charts:** Minimalist line graphs with no axes—only a soft shaded area below the line using a 5% opacity Primary Blue.