# Harshvarddhan Tiwari — Portfolio

I’m Harsh, a web developer based in India. I build websites for small businesses and work on a multilingual healthcare site at Prague Clinics.

I like working on both sides of a form. How should a three-step booking flow read in Arabic? Where should an enquiry go once someone clicks Send? Those questions shape how I approach interfaces, integrations and automation.

**[Visit my portfolio ↗](https://harshvarddhantiwari.github.io/)**

## About the project

I built this as a single page so you can move between my experience, skills and selected projects without losing your place. You can also download my résumé or get in touch.

- The Liquid Glass navigation follows the section you’re reading. In the mobile menu, a second highlight follows your finger or pointer while the active section stays marked.
- The site follows your system theme until you choose light or dark. The navigation and floating icons respect your reduced-motion preference.
- The contact dialog keeps your draft if submission fails. After acceptance, a short confirmation replaces the form.

## Built with

| Technology | How I use it |
| --- | --- |
| [Astro](https://astro.build/) and TypeScript | Static HTML, reusable components, typed content and browser interactions |
| CSS and [Geist](https://vercel.com/font) | Responsive layouts, translucent surfaces, motion and self-hosted type |
| [Formspree](https://formspree.io/) | Asynchronous project enquiries |
| GitHub Actions and GitHub Pages | Automated checks, builds and hosting |

## Run locally

Use Node.js 24 (see [`.nvmrc`](.nvmrc)) and npm.

```sh
git clone https://github.com/harshvarddhantiwari/harshvarddhantiwari.github.io.git
cd harshvarddhantiwari.github.io
npm ci
npm run dev
```

Open the URL Astro prints in the terminal. For a local preview, leave `PAGES_URL` unset.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm test` | Run the test suite with mocked form submissions |
| `npm run check` | Check Astro and TypeScript files |
| `npm run build` | Run type checks, build `dist/` and validate static files |
| `npm run audit:output` | Check the latest build for broken references, form configuration and unintended files |
| `npm run preview` | Serve the local build on port 4322 |

## Contact form

Direct email is always available. Online submissions are off by default. For local development, create a file named `.env.local` with these public build variables.

```dotenv
PUBLIC_FORMSPREE_ID=
PUBLIC_CONTACT_ENABLED=false
```

To enable submissions, enter the eight-character ID from your Formspree endpoint and set `PUBLIC_CONTACT_ENABLED` to `true`. Restart the development server or rebuild. Keep private keys out of both variables. For automated builds, use GitHub Actions repository variables with the same names.

Formspree processes and stores enquiries. A hidden honeypot field and provider-managed spam filtering help limit unwanted submissions without a CAPTCHA. The confirmation means Formspree accepted the request for processing. A submission can still be flagged as spam.

## Deployment

On each push to `master`, the [GitHub Actions workflow](.github/workflows/pages.yml) installs dependencies from the lockfile, runs the tests, builds and audits the site, then publishes `dist/` to GitHub Pages. The workflow also supports manual runs on `master`.

If you’re deploying a fork, update the repository and hostname checks in the workflow and [Pages configuration](scripts/pages.mjs) first.

## Acknowledgements and license

I self-host Geist and Geist Mono under the [SIL Open Font License](public/fonts/OFL.txt). Technology icons come from [Simple Icons](https://simpleicons.org/). The marks belong to their respective owners.

The original site used [portfolYOU](https://github.com/yousinix/portfolYOU) by Youssef Raafat. Its [MIT license and copyright notice](LICENSE) are preserved in this repository.

---

Designed, developed and maintained by **Harshvarddhan Tiwari**.
