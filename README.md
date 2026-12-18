# Saawan Ebe — Portfolio V2

Astro + Pages CMS, with content separated from the provisional design. This repository is for the new version; the previous site and development history are archived in [saawanebe-old](https://github.com/ebesaawan/saawanebe-old).

## Content editing

1. Open [Pages CMS](https://app.pagescms.org/).
2. Grant the app access to the new **ebesaawan/saawanebe** repository if prompted. Choose **main**.
3. Edit Homepage or Case studies. Each case study has a cover, intro, project metadata, published toggle, sort order and reorderable layout blocks.
4. Upload images in Media or using an image field. An uploaded image takes precedence over the existing source URL. Section headings generate the case study navigation automatically.
5. Each save commits content and starts a GitHub Actions build/deploy.

## Design and source

- `content/`: JSON content, editable in Pages CMS.
- `src/pages/`: home and dynamic case study routes.
- `src/components/`: reusable case study blocks.
- `src/layouts/SiteLayout.astro` and `src/styles/site.css`: shared UI and typography.
- `public/uploads/`: CMS image library.
- `public/about/`, `public/play/`, `public/css/`, `public/js/`: temporary legacy About and Play pages and only the assets they require. These can be replaced when V2's design is finalized.

The current layout is a development scaffold, not the final design. Imported images still use Framer CDN URLs; migrate the media, confirm webfont licenses, implement an independent contact mechanism, and test all pages before moving the custom domain.

## Local development

```sh
npm ci
npm run dev
npm run check:content
npm run build
npm run preview
```

## GitHub Pages

In Settings → Pages choose **GitHub Actions** as the source. The workflow deploys the built static output from `main` to https://ebesaawan.github.io/saawanebe/. If the first deployment failed before Pages was enabled, re-run the workflow from Actions.

The custom domain continues to point to Framer for now. When ready to move it, update the Astro site URL and base path (SITE_BASE=/), then configure the custom domain and DNS separately.
