# Everora Life

Website for Everora Life, a trading name of Everora Financial Group Inc. Built with Next.js and MySQL.

- Eleven public pages, including one page per insurance product
- Five forms: quote, contact, agent request, job application and agent interest
- A staff area at `/admin`: requests, assigning agents, people and website text
- An agent area at `/portal`: the requests assigned to that agent, their licences and their public profile
- Staff and agents sign in at `/login`. An admin adds agents, or they create an account at `/register`

`requirements.md` holds the scope and the details still needed from the client.

## Two modes

`SITE_MODE` is read when the site is **built**.

| Mode | What visitors get |
| --- | --- |
| `test` (default) | The whole site, open to anyone with the link, with `noindex`, "test form" notices, and `[TEST]` in email subjects |
| `live` | The public website |

Stay on `test` until the client's licence has been checked on the regulator's register. Real personal details must not be collected before then.

## Run it on your computer

You need Node 22 or later and a MySQL or MariaDB database.

```bash
npm install
cp .env.example .env.local      # fill in the database and email settings
npm run admin:password          # prints ADMIN_PASSWORD_HASH and SESSION_SECRET to paste in
npm run db:setup                # creates the tables, safe to run again
npm run dev                     # http://localhost:3000
```

The first admin signs in at `/login` with `ADMIN_EMAIL` and the password that `admin:password` printed. Choose a new password under your name in the menu.

| Command | What it does |
| --- | --- |
| `npm test` | Tests the form and website text rules |
| `npm run lint`, `npm run typecheck` | Checks the code |
| `npm run package` | Builds the site into `deploy`, and packs it as `deploy.tar.gz` to upload |

## Edit the content

| To change | Edit |
| --- | --- |
| Phone, email, hours, company story, products, open roles, page headings, home page questions | **Website text** in `/admin` |
| Company licences | **Website text** in `/admin`, admins only |
| Privacy and Terms | `app/privacy/page.tsx`, `app/terms/page.tsx` |
| Menu and brand name | `app/content.ts` |
| Starting product text, and adding a product | `app/products.ts` |
| Form questions and email wording | `lib/forms.ts` |
| Colours | the variables at the top of `app/globals.css` |
| Logo files | `public/brand/`, and `app/logo.tsx` for the one drawn on the site |

Anything the client hasn't supplied shows as `[SOMETHING REQUIRED]`. It disappears when you fill in the matching value.

Right after an upload, a page can show the starting text for its first visitor. It then changes to your saved text.

## Who can do what

| Role | Can do |
| --- | --- |
| Admin | Everything |
| Staff | Requests, CVs, exports and assigning agents |
| Editor | Website text, but not company licences |
| Agent | Only the requests assigned to them |

- **Add staff:** `/admin` > People > Invite. They get an email to choose a password. The page also shows the link, so you can send it yourself if email isn't set up.
- **Add an agent:** `/admin` > People > Add an agent. They choose a password from the link, with no further approval. They can be given requests once a licence is checked.
- **Approve an agent:** they register and confirm their email. Check their licence on the regulator's register, mark it as checked, then approve them.
- **Show an agent on the website:** they write a profile in their agent area and you approve it in People, or you write it there with their agreement. It shows on Find an agent while their account is active and a licence is checked. Clients can then ask for them by name.
- **Assign a request:** open it and choose a person. Only agents with a checked licence in that province or state are listed. An agent the client asked for is already filled in.
- **Someone leaves:** open them in People and choose Suspend. They are signed out at once and their open requests go back to the office.

## Put it on Spaceship (cPanel)

These steps haven't been tried on a real Spaceship account yet. Test them in the trial period.

1. On your computer, set `SITE_MODE=test` in `.env.local` and run `npm run package`.
2. In cPanel, create a MySQL database and user. Import `deploy/schema.sql` with phpMyAdmin.
3. Set up a mailbox for the site to send from. Spaceship's hosting plan doesn't include one: use Spacemail, which is a separate plan, or another email service. The site works without it, but sends no emails until the `SMTP_` settings are filled in.
4. Create a private folder for CVs and agent photos in your home folder, **outside** `public_html`, for example `/home/USER/everora-cvs`.
5. Create a folder outside `public_html`, for example `/home/USER/everora`. Upload `deploy.tar.gz` there with File Manager and extract it.
6. In **Setup Node.js App**, choose Node 22 or later, production mode, that folder as the application root and `app.js` as the startup file.
7. Add every variable from `.env.example` there, except `SITE_MODE`, which is already built in. Run `npm run admin:password` for a new admin password and session secret. `PUBLIC_URL` is the site's real address, because emailed links use it.
   Also add `NODE_OPTIONS` with the value `--max-old-space-size=200 --max-semi-space-size=4`. It kept the site near 240 MB of memory in tests, against 420 MB without it. The plan allows 512 MB.
8. Turn on SSL for the domain, then restart the app.
9. Sign in at `/login`, open your name in the menu and choose a new password. Then invite the client.
10. Send each form once and check the emails arrive, including at Gmail and Outlook addresses. Check that the domain has the SPF, DKIM and DMARC records your email service asks for.
11. Ask Spaceship how many emails you may send per hour.

To update the site, run `npm run package` again, upload the new `deploy.tar.gz`, delete the old `site` folder, extract, import `schema.sql` in phpMyAdmin again and restart. Importing it again only adds missing tables. Requests, accounts, website text, CVs and photos live outside it, so they are kept.

## Go live

- [ ] Licence checked on the regulator's register, and entered in **Website text**
- [ ] No `REQUIRED` placeholders left on any page
- [ ] Privacy and Terms completed by a lawyer
- [ ] Product pages checked by a licensed agent in each market
- [ ] Test requests, test accounts and test CVs deleted
- [ ] `SITE_MODE=live npm run package`, upload, restart
- [ ] Sign-in limits checked: enter a wrong password seven times on one phone, then sign in from another network. Only the first should be blocked
- [ ] Backups set up for the database **and** the CV folder

## Good to know

- Each request is saved before any email is sent. If an email fails, the request is still in `/admin`, with a button to send the email again.
- CVs must be PDF or Word, up to 5 MB. The site checks the type but doesn't scan for viruses.
- `ADMIN_PASSWORD_HASH` only works until the first admin account exists. After that, use "Forgot password" on the sign-in page.
- People stay signed in for 8 hours.
- Requests and CVs are kept until someone deletes them. `/admin` has no delete button: remove the row from the `submissions` table in phpMyAdmin, and its file from the CV folder.

## Footage

The mother and child clip is from [Pexels](https://www.pexels.com/video/4812010/), under the [Pexels licence](https://www.pexels.com/license/). It was colour graded, cropped and looped for this site.
