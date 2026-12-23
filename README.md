# Sillwell: home and commercial cleaning

Landing page for a fictional cleaning company, by Compass Digital. Static HTML, CSS and JavaScript with no build step or dependencies.

Live: https://compass-cleaning.vercel.app

## Run locally

Serve the folder with any static server, for example `npx serve .`

## Connecting the forms

The booking, commercial quote and newsletter forms validate in the browser and send nothing. After validation they say so, and offer to copy the details. To go live:

1. Set `CONFIG.endpoint` at the top of `script.js` to a URL that accepts a JSON `POST`. Each request has a `kind`: `booking`, `commercial-quote` or `newsletter`. The page reports success only after the server answers with a 2xx status, and shows an error otherwise.
2. Validate again on the server and add spam protection. Browser checks are a convenience, not a safeguard.
3. Replace the placeholder phone number and email in `index.html`, `script.js`, `privacy.html` and `terms.html`. `.example` domains and 555-01xx numbers are reserved and reach nobody.
4. Update `privacy.html` and `terms.html` with reviewed policies.

## WhatsApp

WhatsApp links stay hidden until `CONFIG.whatsapp` holds a real number in international format, digits only.

## Replacing sample content

- **Reviews:** the three quotes are written for this design and labelled as samples. Swap in verified reviews, then remove the `.sample-note` element.
- **Before and after:** the "before" images are stock photos with dust and marks drawn on. Replace each `assets/img/ba-*` pair with real jobs, with the customer's permission, and update the note under the slider.
- **Social links:** they open each platform's home page until the company has accounts.
- **Service areas:** the names in the footer are invented.

See `DESIGN.md` for the visual system and `CREDITS.md` for photo sources.
