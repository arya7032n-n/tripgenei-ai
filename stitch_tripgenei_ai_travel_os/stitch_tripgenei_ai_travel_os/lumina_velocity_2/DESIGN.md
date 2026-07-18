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
  tertiary: '#943700'
  on-tertiary: '#ffffff'
  tertiary-container: '#bc4800'
  on-tertiary-container: '#ffede6'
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
  tertiary-fixed: '#ffdbcd'
  tertiary-fixed-dim: '#ffb596'
  on-tertiary-fixed: '#360f00'
  on-tertiary-fixed-variant: '#7d2d00'
  background: '#faf8ff'
  on-background: '#191b23'
  surface-variant: '#e1e2ed'
typography:
  headline-xl:
    fontFamily: Poppins
    fontSize: 48px
    fontWeight: '600'
    lineHeight: '1.2'
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Poppins
    fontSize: 32px
    fontWeight: '600'
    lineHeight: '1.25'
    letterSpacing: -0.01em
  headline-lg-mobile:
    fontFamily: Poppins
    fontSize: 24px
    fontWeight: '600'
    lineHeight: '1.3'
  headline-md:
    fontFamily: Poppins
    fontSize: 24px
    fontWeight: '500'
    lineHeight: '1.4'
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: '1.6'
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: '1.5'
  body-sm:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: '1.5'
  label-md:
    fontFamily: Poppins
    fontSize: 14px
    fontWeight: '500'
    lineHeight: '1'
    letterSpacing: 0.01em
  button:
    fontFamily: Poppins
    fontSize: 16px
    fontWeight: '500'
    lineHeight: '1'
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
  lg: 48px
  xl: 80px
  gutter: 24px
  margin-mobile: 20px
  margin-desktop: 64px
---

## Brand & Style
The design system is engineered for a high-performance AI startup, prioritizing clarity, technical sophistication, and a sense of effortless intelligence. The brand personality is "Enlightened Efficiency"—cutting-edge technology presented through a human-centric, approachable lens.

The visual style draws heavily from **Apple-inspired Minimalism** fused with **Modern Glassmorphism**. This is achieved through high-quality typography, generous whitespace (negative space as a functional element), and multi-layered translucent surfaces. The goal is to evoke a sense of weightlessness and speed, suggesting that the underlying AI is powerful yet unobtrusive.

## Colors
The palette is rooted in a spectrum of technical blues, conveying reliability and precision. 

- **Primary & Secondary:** Used for core brand actions and navigational highlights.
- **Accent:** Reserved for AI-specific features, "magic" moments, and active agent states.
- **Background:** A crisp, cool slate-white (#F8FAFC) that provides a sterile yet premium canvas for glassmorphic layers.
- **Translucency:** Surface colors must utilize 70-80% opacity with a `20px` to `32px` backdrop blur to maintain legibility while achieving the glass effect.

## Typography
This design system employs a dual-typeface strategy to balance character with utility. 

- **Poppins** is used for all display levels, headlines, and interactive labels (buttons, tabs). Its geometric construction aligns with the modern startup aesthetic.
- **Inter** handles all body copy and data-heavy strings. Its high x-height and technical neutrality ensure maximum readability for AI-generated insights and complex documentation.
- **Weight Usage:** Stick to Medium (500) and SemiBold (600) for headlines to maintain a clean, high-end editorial feel. Avoid heavy/black weights.

## Layout & Spacing
The layout follows a **Fluid Grid** model with generous safe areas to reinforce the "Apple-inspired" sense of space.

- **Grid:** 12-column desktop grid with 24px gutters.
- **Rhythm:** An 8px linear scale is used for all internal component spacing (8, 16, 24, 32...).
- **Vertical Air:** Section headers should be separated by at least `lg` (48px) spacing. AI chat interfaces or dashboards should use `xl` (80px) top/bottom margins on desktop to allow the content to "breathe" in the center of the viewport.
- **Mobile Reflow:** On mobile, margins shrink to 20px, and grid columns collapse to a single-stack layout, maintaining the same 8px spacing rhythm.

## Elevation & Depth
Depth is created through **Glassmorphism** and **Ambient Shadows** rather than traditional solid fills.

- **The Glass Stack:** Interactive cards sit on a "Level 1" surface (Background blur 20px, 70% white fill, 1px white border at 20% opacity).
- **Shadows:** Use extremely diffused, low-opacity shadows. For a floating card, use: `0px 20px 40px rgba(37, 99, 235, 0.08)`. The blue tint in the shadow prevents the UI from looking muddy.
- **Z-Index Philosophy:**
  - Base: #F8FAFC
  - Card/Surface: Glass Layer (Level 1)
  - Popovers/Modals: Elevated Glass Layer (Level 2) with a slightly higher shadow intensity and backdrop-filter: brightness(0.95).

## Shapes
The shape language is defined by a consistent, ultra-soft radius that evokes a friendly, modern feel.

- **Core Radius:** All standard cards, input fields, and containers must use a **20px** corner radius.
- **Small Elements:** Buttons and tags use a proportional 12px radius or a full pill shape where appropriate.
- **Consistency:** Avoid mixing sharp corners with rounded ones. Even nested elements should follow a concentric corner radius (Outer Radius - Padding = Inner Radius).

## Components
Consistent implementation of these components is vital for the design system's cohesion:

- **Gradient Buttons:** Primary buttons use a linear gradient from `#2563EB` to `#4F46E5` (135 degrees). Text is white, Poppins Medium, with a subtle drop shadow to lift it from the gradient.
- **Modern Input Fields:** Inputs are ghost-styled with a `1px` border (`rgba(0,0,0,0.1)`). On focus, the border becomes `#2563EB` with a soft blue glow. Backgrounds are solid white or very lightly translucent glass.
- **Blurred Cards:** Containers for AI insights use the Level 1 Glass stack. They must include a `1px` top-left highlight border to simulate light hitting the glass edge.
- **Agent Status Indicators:** Use a pulse animation for "Active" states. An AI Agent's status should be a pill-shaped badge with a subtle background tint of the status color (e.g., Light Blue for 'Thinking', Green for 'Ready').
- **Professional Charts:** Use the primary and secondary blues for data series. Lines should be smoothed (Bezier) rather than jagged, with area fills using a light-to-transparent blue gradient.
- **Micro-interactions:** Hovering over a glass card should increase the backdrop blur and slightly shift the Y-offset of the shadow to simulate a "lift."