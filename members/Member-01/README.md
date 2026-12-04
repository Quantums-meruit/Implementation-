# Member 1 — Product foundation and integration

**Primary ownership:** shared application foundation, brand identity, visual system, navigation shell, and cross-feature integration.

## Frontend responsibilities

- Maintain the MosaicLink brand component and favicon direction.
- Own shared design tokens, typography, colour palette, spacing conventions, and reusable layout patterns.
- Keep navigation and shared page structure consistent across feature modules.
- Review responsive behaviour, keyboard access, focus states, and shared component consistency.
- Coordinate feature integration so independently developed modules work as one application.

## Backend and integration responsibilities

- Agree on API response conventions with the backend platform owner.
- Maintain the integration checklist and verify feature-to-feature connections.
- Coordinate route registration, shared error handling, and milestone smoke checks.
- Support final deployment verification and the classroom demonstration.

## Current shared assets

- `frontend/Brand.jsx` — reusable MosaicLink brand mark and wordmark.
- `frontend/design-tokens.css` — shared colour, typography, and surface tokens.
- `../../client/src/App.jsx` — application composition and navigation integration.
- `../../client/src/styles.css` — shared responsive component and page styling.

Keep feature-specific behaviour inside its assigned member workspace. Shared application files should be changed carefully and coordinated through review.
