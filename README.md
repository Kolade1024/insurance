# Everora Life

Website for Everora Life, a trading name of Everora Financial Group Inc. Built with Next.js and MySQL.

- Eleven public pages, including one page per insurance product
- Five forms: quote, contact, agent request, job application and agent interest
- A staff area at `/admin` to search, filter, update and export requests

`requirements.md` holds the scope and the details still needed from the client.

## Two modes

`SITE_MODE` is read when the site is **built**.

| Mode | What visitors get |
| --- | --- |
| `preview` (default) | A password on the whole site, `noindex`, "test form" notices, and `[TEST]` in email subjects |
| `live` | The public website |

Stay on `preview` until the client's licence has been checked on the regulator's register. Real personal details must not be collected before then.

## Run it on your computer

You need Node 22 or later and a MySQL or MariaDB database.

```bash
npm install
cp .env.example .env.local      # fill in the database and email settings
npm run admin:password          # prints ADMIN_PASSWORD_HASH and SESSION_SECRET to paste in
npm run db:setup                # creates the tables, safe to run again
npm run dev                     # http://localhost:3000
```

| Command | What it does |
| --- | --- |
| `npm test` | Tests the form rules |
| `npm run lint`, `npm run typecheck` | Checks the code |
| `npm run package` | Builds the site into `./deploy`, ready to upload |

## Edit the content

| To change | Edit |
| --- | --- |
| Phone, email, address, hours, licences, menu, home page questions | `app/content.ts` |
| Products, open roles | `app/products.ts` |
| Form questions and email wording | `lib/forms.ts` |
| Colours | the variables at the top of `app/globals.css` |
| Logo files | `public/brand/`, and `app/logo.tsx` for the one drawn on the site |

Anything the client hasn't supplied shows as `[SOMETHING REQUIRED]`. It disappears when you fill in the matching value.

## Put it on Spaceship (cPanel)

These steps haven't been tried on a real Spaceship account yet. Test them in the trial period.

1. On your computer, set `SITE_MODE=preview` in `.env.local` and run `npm run package`.
2. In cPanel, create a MySQL database and user. Import `deploy/schema.sql` with phpMyAdmin.
3. Create a mailbox for the site to send from.
4. Create a private folder for CVs in your home folder, **outside** `public_html`, for example `/home/USER/everora-cvs`.
5. Upload the contents of `deploy` to a folder outside `public_html`, for example `/home/USER/everora`.
6. In **Setup Node.js App**, choose Node 22 or later, production mode, that folder as the application root and `app.js` as the startup file.
7. Add every variable from `.env.example` there, except `SITE_MODE`, which is already built in. Use a new admin password and session secret.
8. Turn on SSL for the domain, then restart the app.
9. Send each form once and check the emails arrive, including at Gmail and Outlook addresses. Check SPF, DKIM and DMARC in cPanel > Email Deliverability.
10. Ask Spaceship how many emails you may send per hour.

To update the site, run `npm run package` again, replace the `site` folder and restart. Requests and CVs live outside it, so they are kept.

## Go live

- [ ] Licence checked on the regulator's register, and entered in `app/content.ts`
- [ ] No `REQUIRED` placeholders left on any page
- [ ] Privacy and Terms completed by a lawyer
- [ ] Product pages checked by a licensed agent in each market
- [ ] Test requests and test CVs deleted
- [ ] `SITE_MODE=live npm run package`, upload, restart
- [ ] Backups set up for the database **and** the CV folder

## Good to know

- Each request is saved before any email is sent. If an email fails, the request is still in `/admin`, with a button to send the email again.
- CVs must be PDF or Word, up to 5 MB. The site checks the type but doesn't scan for viruses.
- Everyone who uses `/admin` shares one password. Changing it signs everyone out.
- Requests and CVs are kept until someone deletes them. `/admin` has no delete button: remove the row from the `submissions` table in phpMyAdmin, and its file from the CV folder.

## Footage

The mother and child clip is from [Pexels](https://www.pexels.com/video/4812010/), under the [Pexels licence](https://www.pexels.com/license/). It was colour graded, cropped and looped for this site.
