---
name: "Zest"
description: "Bold, playful, and tactile light-mode design system with chunky display typography, pill buttons, big soft corners, and vivid violet, amber, and cyan accents for openvoicelabs."
---

## Overview

Zest is a bold, playful, and approachable light-mode design system built for openvoicelabs' AI voice, speech synthesis, and audio creation suite. It pairs chunky, expressive display typography (**Bricolage Grotesque**) with crisp, legible UI copy (**Plus Jakarta Sans**) on airy lavender-tinted surfaces (`#F6F5FF` background, `#FEFEFF` cards) punctuated by vivid Electric Violet (`#853EFE`), Amber (`#F49900`), and Cyan (`#00A3DD`). Generous soft corners and pill-shaped actions make complex audio tooling feel inviting, tactile, and effortless.

## Colors

The Zest palette uses an energetic light-mode foundation with high-contrast deep plum ink (`#221D35`) and muted slate-violet secondary text (`#5F5B6E`).

- **Primary (`#853EFE`):** Reserved for primary calls to action, active navigation states, key metrics, and links. Paired with `#FFFFFF` (`on-primary`).
- **Primary Soft (`#E9E4FF`):** Used for tinted chips, selected table rows, active tab pills, and soft secondary buttons. Paired with `#221D35` (`on-primary-soft`) or `#853EFE`.
- **Secondary (`#F49900`):** Warm amber accent for secondary highlights, featured badges, and audio/creator emphasis. Paired with `#221D35` (`on-secondary`).
- **Tertiary (`#00A3DD`):** Vivid cyan for charts, tags, waveform accents, and category tiles. Paired with `#221D35` (`on-tertiary`).
- **Background (`#F6F5FF`), Surface (`#FEFEFF`), Surface 2 (`#EEEBFF`):** Tonal layering from page canvas to elevated cards to inset fields and panels.
- **Line (`#DDDAEB`):** Subtle 1px hairlines and dividers.
- **Inverse (`#2F2054`):** Deep violet-indigo for dark feature cards, audio player docks, and toasts, paired with `#FFFFFF` (`on-inverse`).
- **Semantic Status:** `success` (`#217B44`), `warning` (`#AB6C00`), `danger` (`#BE423F`), each paired with `#FFFFFF`.

```yaml
colors:
  primary: "#853EFE"
  on-primary: "#FFFFFF"
  primary-soft: "#E9E4FF"
  on-primary-soft: "#221D35"
  secondary: "#F49900"
  on-secondary: "#221D35"
  tertiary: "#00A3DD"
  on-tertiary: "#221D35"
  background: "#F6F5FF"
  on-background: "#221D35"
  surface: "#FEFEFF"
  on-surface: "#221D35"
  surface-2: "#EEEBFF"
  on-surface-2: "#221D35"
  ink: "#221D35"
  ink-2: "#5F5B6E"
  line: "#DDDAEB"
  inverse: "#2F2054"
  on-inverse: "#FFFFFF"
  success: "#217B44"
  on-success: "#FFFFFF"
  warning: "#AB6C00"
  on-warning: "#0D0D0D"
  danger: "#BE423F"
  on-danger: "#FFFFFF"
```

## Typography

Zest pairs **Bricolage Grotesque** for chunky, characterful display and section headlines with **Plus Jakarta Sans** for clean, geometric body copy, form controls, and tabular metrics. All typography levels larger than `32px` include a `-mobile` counterpart.

```yaml
typography:
  display-lg:
    fontFamily: "Bricolage Grotesque"
    fontSize: 56px
    fontWeight: 800
    lineHeight: 62px
    letterSpacing: -1.2px
  display-lg-mobile:
    fontFamily: "Bricolage Grotesque"
    fontSize: 32px
    fontWeight: 800
    lineHeight: 38px
    letterSpacing: -0.6px
  display-md:
    fontFamily: "Bricolage Grotesque"
    fontSize: 44px
    fontWeight: 700
    lineHeight: 50px
    letterSpacing: -0.8px
  display-md-mobile:
    fontFamily: "Bricolage Grotesque"
    fontSize: 30px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.4px
  headline-lg:
    fontFamily: "Bricolage Grotesque"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 42px
    letterSpacing: -0.5px
  headline-lg-mobile:
    fontFamily: "Bricolage Grotesque"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.3px
  headline-md:
    fontFamily: "Bricolage Grotesque"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.3px
  headline-sm:
    fontFamily: "Bricolage Grotesque"
    fontSize: 22px
    fontWeight: 700
    lineHeight: 28px
    letterSpacing: -0.2px
  title-lg:
    fontFamily: "Bricolage Grotesque"
    fontSize: 18px
    fontWeight: 700
    lineHeight: 24px
    letterSpacing: -0.1px
  title-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 16px
    fontWeight: 700
    lineHeight: 22px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 26px
    letterSpacing: 0px
  body-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 11px
    fontWeight: 700
    lineHeight: 14px
    letterSpacing: 0.4px
```

## Layout & Spacing

Desktop layouts use a centered **Fixed-Max-Width Grid** (`max-w-[1200px]` for marketing and focused tools, `max-w-[1280px]` for dense dashboards and tables) with generous horizontal padding (`32px`) and a strict `4px` / `8px` spacing scale. Sections are separated by `48px`–`64px` vertical rhythm, while internal card padding uses `24px`.

```yaml
spacing:
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 24px
  2xl: 32px
  3xl: 48px
  4xl: 64px
```

## Elevation & Depth

Zest relies on **Tonal Layering** (`#F6F5FF` background → `#FEFEFF` surface → `#EEEBFF` inset panels) paired with crisp `1px` `#DDDAEB` hairline borders and soft violet-tinted ambient shadows (`0 8px 24px -4px rgba(34, 29, 53, 0.06)`). Avoid heavy drop shadows or dark glowing blurs. Interactive cards lift subtly on hover (`-translate-y-0.5`).

## Shapes

Big, friendly soft corners define Zest's tactile personality. Buttons, badges, and filter chips are always pill-shaped (`9999px`), while cards and modal sheets use `20px` (`xl`) or `24px` (`2xl`) corners, and form inputs use `12px` (`md`) or `16px` (`lg`).

```yaml
rounded:
  sm: 8px
  DEFAULT: 12px
  md: 14px
  lg: 16px
  xl: 20px
  2xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Interactions feel snappy and buoyant. Button presses and chip selections respond within `120ms`, while card hovers and accordion expansions settle smoothly in `220ms`. Animate only `transform`, `opacity`, and color properties, respecting `prefers-reduced-motion`.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Clear, encouraging, and studio-grade without stiff corporate jargon. Speak directly to creators, developers, and publishers.
- **Capitalisation:** Sentence case for body copy, descriptions, and form helpers; concise Title Case for navigation links, card titles, and primary action buttons.
- **Numbers & Metrics:** Always use `tabular-nums` for character counts, durations, prices, and table figures.
- **States:** Empty, loading, and error states explain what happened in plain openvoicelabs terms and offer a clear single recovery action.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
