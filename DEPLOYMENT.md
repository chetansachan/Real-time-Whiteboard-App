# Deployment

Hosted on [Render](https://render.com) on the free plan.

| Component | Render service | Type | URL |
| --- | --- | --- | --- |
| Whiteboard app | `real-time-whiteboard` | Static site (publish `dist`) | https://real-time-whiteboard-ztwp.onrender.com |

## How deploys work

- Every push to `main` on `https://github.com/chetansachan/Real-time-Whiteboard-App` redeploys the static site automatically (`autoDeploy: yes`).
- The build is a plain Vite production build; the published directory is `dist`.
- Free static sites stay on the free plan indefinitely. The URL does not expire.

## Manual redeploy

```bash
git push origin main
```
