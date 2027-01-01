# Axial website

Landing page of Axial, a desktop app that takes AI agents through tests, checks and review. It is a static site built with Astro and Tailwind CSS, in Spanish (`/es/`) and English (`/en/`).

## Commands

Run them from the root of the project.

| Command           | Action                                      |
| :---------------- | :------------------------------------------ |
| `npm install`     | Installs dependencies                       |
| `npm run dev`     | Starts local dev server at `localhost:4321` |
| `npm run build`   | Builds the production site to `./dist/`     |
| `npm run preview` | Previews the build locally                  |
| `npm run check`   | Checks types with `astro check`             |
| `npm test`        | Runs the tests with Vitest                  |

## Dependencies

Astro 7 needs Node 22.23.4 or later.

`overrides` in `package.json` gives SVGO, which comes with Astro, patched versions of three of its packages. Without them `npm audit` reports five problems, and `npm audit fix --force` "fixes" them by going back to Astro 5, which has worse ones. Remove the overrides once `npm audit` stays clean without them.

## SITE_URL

`SITE_URL` is an optional environment variable, read at build time, with the public address of the site. It is used for the absolute URLs (canonical, hreflang, Open Graph, structured data) and the sitemap. Without it the build uses `https://axial.tomassorgetti.com.ar`. `.env` files are not read for it.

## Analytics

`BaseLayout.astro` loads [Vercel Web Analytics](https://vercel.com/docs/analytics). It counts visits only on a Vercel deployment, after enabling **Analytics** for the project in the dashboard.

## Security headers

`public/_headers` defines the headers. Netlify and Cloudflare Pages read it; **other hosts ignore it**, so you have to configure them yourself.

`npm run build` adds the hashes of the inline scripts to the `Content-Security-Policy` in `dist/_headers`. On other hosts, copy that built value, not the one in `public/`, and copy it again whenever an inline script or its data changes.

### Vercel

`vercel.json` in the project root:

```json
{
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        { "key": "Content-Security-Policy", "value": "<value from dist/_headers>" },
        { "key": "Strict-Transport-Security", "value": "max-age=31536000" },
        { "key": "X-Content-Type-Options", "value": "nosniff" },
        { "key": "Referrer-Policy", "value": "strict-origin-when-cross-origin" },
        { "key": "Permissions-Policy", "value": "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
        { "key": "X-Frame-Options", "value": "DENY" },
        { "key": "Cross-Origin-Opener-Policy", "value": "same-origin" }
      ]
    }
  ]
}
```

### Nginx

Inside the `server` block. A `location` with its own `add_header` does not inherit these, so repeat them there.

```nginx
add_header Content-Security-Policy "<value from dist/_headers>" always;
add_header Strict-Transport-Security "max-age=31536000" always;
add_header X-Content-Type-Options "nosniff" always;
add_header Referrer-Policy "strict-origin-when-cross-origin" always;
add_header Permissions-Policy "camera=(), microphone=(), geolocation=(), payment=(), usb=()" always;
add_header X-Frame-Options "DENY" always;
add_header Cross-Origin-Opener-Policy "same-origin" always;
```
