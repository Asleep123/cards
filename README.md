# Cards

A fun bot created using [Carbon](https://github.com/buape/carbon).

Play all sorts of card games (soon tm) in Discord with your friends or against bots.

## Development
To run:

- Copy .env.example as .env and fill with secrets. `DATABASE_URL` is by default the DB that `bun db:create` makes.
- `bun i`
- `bun db:create`
- `bunx --bun prisma db push`
- `bun dev`
