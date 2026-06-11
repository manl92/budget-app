# Design

## Theme

Dark navy throughout (single theme, no light mode). Matches current YNAB iOS dark design from user screenshots.

## Color Palette (OKLCH)

| Token | Value | Use |
|---|---|---|
| `--bg` | `oklch(0.14 0.028 282)` | Page background (near-black navy) |
| `--surface` | `oklch(0.185 0.032 282)` | List rows |
| `--surface-2` | `oklch(0.225 0.036 282)` | Cards, sheets, chips |
| `--surface-3` | `oklch(0.27 0.04 282)` | Elevated pills, pressed states |
| `--divider` | `oklch(0.24 0.03 282)` | 1px row dividers |
| `--ink` | `oklch(0.965 0.006 286)` | Primary text |
| `--muted` | `oklch(0.68 0.03 286)` | Secondary text, labels |
| `--accent` | `oklch(0.71 0.13 287)` | Periwinkle — active tab, links, buttons, numpad operators |
| `--green` | `oklch(0.80 0.185 127)` | Lime green — funded pills, RTA banner, positive balances |
| `--green-ink` | `oklch(0.25 0.07 130)` | Text on green |
| `--yellow` | `oklch(0.84 0.13 95)` | Attention pills (unassigned) |
| `--yellow-ink` | `oklch(0.30 0.07 95)` | Text on yellow |
| `--red` | `oklch(0.68 0.19 22)` | Overspent, delete actions |

Available-pill status: green when > 0, red when < 0, gray (surface-3 + muted) when 0 after spending, yellow when 0 with nothing assigned.

## Typography

System stack: `-apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", Roboto, sans-serif`. One family, weight contrast only.

- Screen titles: 34px/800 (like "Accounts", "Spending")
- Group headers / section: 17px/700
- Row text: 17px/400–600
- Amount pills: 15px/700, `tabular-nums`
- Labels/captions: 13px/500 muted

## Components

- **Pills everywhere**: amounts in fully-rounded filled pills; buttons are full-radius pills; header icon clusters are pill containers with `surface-2` bg
- **RTA banner**: full-width green rounded-2xl bar, amount left (bold), "Ready to Assign ›" right, dark green text
- **Category rows**: 3 columns — name (truncate) / assigned (plain, tappable) / available (pill); 3px animated progress bar at row bottom
- **Group headers**: chevron + bold name left; stacked "Assigned / Available" two-column totals right
- **Tab bar**: floating rounded-full bar, blur backdrop, 5 tabs (Home, Plan, Spending, Accounts, Reflect), active tab gets lighter pill + periwinkle tint
- **FAB**: "+ Transaction" dark glass pill, bottom-right above tab bar
- **Sheets**: slide-up with spring (damping 32, stiffness 340), rounded-t-20, drag-to-dismiss; Add Transaction is full-height with curved lighter header zone and calculator numpad
- **Numpad**: 4-col calculator grid; digits white 28px, operators periwinkle, "done" filled accent pill

## Motion

- Springs for sheets/FAB; `cubic-bezier(0.32, 0.72, 0, 1)` for collapses (iOS feel); 150–300ms
- Count-up on balance changes (~600ms ease-out-quint)
- Progress bars fill on mount with stagger (30ms/row)
- All gated behind `prefers-reduced-motion`

## Layout

- Single column, max-width 430px content padding 16px
- Safe-area insets: `env(safe-area-inset-*)` on tab bar and sheets
- Z-scale: content < fab(40) < tabbar(50) < popover(60) < sheet-backdrop(70) < sheet(71)
