# Quality checklist

## Frontend

- [ ] Verify the landing page at 320px, 360px, tablet and desktop widths.
- [ ] Check keyboard navigation, visible focus states and form labels.
- [ ] Confirm loading, empty, success and error states for each live feature.
- [ ] Confirm API requests use the shared client and do not hard-code secrets.

## Backend

- [ ] Validate request bodies before database writes.
- [ ] Verify authentication and authorization on every protected endpoint.
- [ ] Check ownership and role boundaries, not only whether controls are visible.
- [ ] Return the shared success/error response shape.
- [ ] Add tests for valid input, invalid input and unauthorized access.

## Integration and release

- [ ] Run `npm run build` and `npm test`.
- [ ] Verify the frontend can reach the deployed API.
- [ ] Verify cookie/session behavior on the actual deployment domains.
- [ ] Verify the app in a private/incognito browser session.
- [ ] Rehearse the product demo and ensure every member can explain their owned module.
