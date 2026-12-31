# auth.socis.ca

Where people sign in, make an account and reset their password, for every SOCIS site.

![The site](docs/screenshot.png)

It's built with Next.js, React and TypeScript, with Prisma and Postgres for the data.

## Run it

The real database and photo storage are only on Vercel, so you need your own Postgres here.

1. Copy `.env.example` to `.env` and put anything in `NEXTAUTH_SECRET`.
2. Start a database. With Docker:

```bash
docker run --name socis-db -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=socis -p 5432:5432 -d postgres
```

3. Install, make the tables and start it:

```bash
npm install
npx prisma db push
npm run dev
```

It's on http://localhost:3000. `npm run check` runs the types, the linter and the formatter.

## Where things are

- `src/app`: the pages
- `src/components`: the parts only this site uses
- `src/server`: everything that touches the database, sign-in and photos
- `src/ui`: the design every SOCIS site shares

`src/ui` and most of `src/server` are the same in every SOCIS repo. If you change something there, copy it to the others.

## Good to know

- Every action in `src/server` checks who you are and what you're allowed to do. Do that in new ones too, because hiding a button doesn't stop anybody.
- Every SOCIS site reads the cookie this one makes, so `NEXTAUTH_SECRET` has to be the same on all of them.
- SMTP2GO lets us send 30 emails an hour. We stop there ourselves, and at 3 an hour for one person. Both numbers are in `src/server/emails.ts`.
- Links in emails work for 10 minutes, and only once.
- All the sites share one database, and only auth.socis.ca's build updates its tables. If you edit `prisma/schema.prisma`, edit it in every repo and deploy auth.socis.ca first.

## License

MIT
