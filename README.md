# Attentia website

The site at https://attentia.prahaasnukala.com. One static page built with Next.js.

    npm install
    npm run dev      # local preview
    npm run build    # writes the finished site to out/

- `src/components/road.ts` draws the highway in the opening and closing sections.
- `src/components/links.ts` holds every outside link and the contact email.
- `src/components/Story.tsx` holds the timeline.

**Publishing:** the address above is a Cloudflare Pages project (`attentia-prahaasnukala`) that takes uploads. Build, zip the contents of `out/`, and upload it as a new deployment. Merging to `main` only updates the older GitHub Pages copy.
