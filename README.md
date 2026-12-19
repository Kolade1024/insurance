# Insurance site template

An insurance site in Next.js. The home page is a framed video hero that rotates through home, drive, weekends and family, then a scroll into an eight-policy wheel that folds into one bundle price. Inner pages share the same frame, footage and footer.

| Page | What it does |
| --- | --- |
| `/insurance` | Pick policies and see the bundle price change |
| `/insurance/<slug>` | One page for each of the eight policies |
| `/find-an-agent` | Map of Texas with search by ZIP, city or language |
| `/claims` | First steps by type of incident, plus a claim report form |
| `/about` | How the agency works and gets paid |
| `/quote` | Quote request form |
| `/privacy`, `/terms` | Starter text |

## Run it

```bash
npm install
npm run dev     # http://localhost:3000
npm run build && npm start
```

## Make it yours

| To change | Edit |
| --- | --- |
| Name, phone, links, headline words, prices, carriers, statistics | `app/content.ts` |
| Bundle discounts | `discounts` in `app/content.ts` |
| Policy page wording | `app/policies.ts` |
| Agents, cities, ZIP codes | `app/agents.ts` |
| Claims steps and carrier phone lines | `app/claims-content.ts` |
| Colours, spacing, motion timing | `app/globals.css` (variables at the top), `app/pages.css` (inner pages and footer) |
| Logo and icons | `app/icons.tsx` (`shield` is the logo) |
| Footage | `public/media/` |

The bundle total, discounted price and saving are calculated from the policy prices.

Each scene uses four files: `<id>.mp4`, `<id>.jpg` (first frame), `<id>-thumb.jpg` (square card image) and `<id>-blur.jpg` (page backdrop). If you swap a clip, update that scene's `track` in `content.ts`, which keeps the tag on its subject.

## Receive the forms

The quote and claim forms check the answers on the server, then post them as JSON to a web address you choose (Zapier, Make, a CRM or your own endpoint). Put it in `.env.local` and restart:

```
FORM_WEBHOOK_URL=https://...
```

Until it is set, the forms say that nothing was sent.

## Before launch

- Replace the placeholders: brand name, phone, email, hours, carriers, prices, discounts, agents and the "2,300+ families" figure.
- Ask a licensed agent to check the policy and claims pages, including the Texas claim deadlines.
- Ask a lawyer to complete Privacy and Terms.
- Set `FORM_WEBHOOK_URL` and send yourself a test. Add spam protection if bots find the forms.

## Footage

All four clips were colour graded, cropped and looped for this site.

| Scene | Source | Licence |
| --- | --- | --- |
| Home | https://www.pexels.com/video/39576523/ | [Pexels](https://www.pexels.com/license/) |
| Drive | https://mixkit.co/free-stock-video/natural-landscape-with-a-road-at-sunset-50267/ | [Mixkit Stock Video Free](https://mixkit.co/license/#videoFree) |
| Weekends | https://www.pexels.com/video/15774455/ | [Pexels](https://www.pexels.com/license/) |
| Family | https://www.pexels.com/video/4812010/ | [Pexels](https://www.pexels.com/license/) |
