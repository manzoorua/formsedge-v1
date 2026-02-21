

## Fix: Published Site Shows 404 on All Routes

### Problem
The published site at `boundless-forms.lovable.app` shows a platform-level "This Page Does Not Exist" 404 error on any route other than `/` (e.g., `/templates`, `/auth`, `/pricing`). This is because the hosting server doesn't know to serve `index.html` for client-side routes handled by React Router.

### Root Cause
There is no `public/_redirects` file in the project. This file tells the hosting platform to redirect all requests to `index.html`, allowing React Router to handle routing client-side.

### Solution
Create a `public/_redirects` file with a single catch-all rule:

```
/*    /index.html   200
```

This tells the server: "For any URL path, serve `index.html` with a 200 status code." React Router then takes over and renders the correct page.

### Steps
1. Create `public/_redirects` with the SPA fallback rule
2. Publish the app again to apply the change

### Technical Details
- The file goes in the `public/` directory so Vite copies it as-is to the build output
- The rule uses status `200` (not `301` or `302`) so the browser stays on the original URL
- This is a standard pattern for all SPAs deployed to static hosting platforms (Netlify, Lovable, etc.)
- No other code changes are needed -- the app routing in `App.tsx` is already correct

