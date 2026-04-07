# OpenTDB Quiz Website (Express + Node + Axios)

This project is an online quiz website built with:

- Node.js
- Express.js
- Axios
- Open Trivia Database API (OpenTDB)

It fetches categories and questions from OpenTDB and presents an interactive quiz UI.

## Run locally

1. Install dependencies:

```bash
npm install
```

2. Start the server:

```bash
npm run dev
```

3. Open in browser:

```text
http://localhost:3000
```

## API routes in this app

- `GET /api/categories` -> fetches categories from OpenTDB
- `GET /api/quiz` -> fetches quiz questions using query options:
  - `amount` (1-20)
  - `category` (`any` or category id)
  - `difficulty` (`any`, `easy`, `medium`, `hard`)
  - `type` (`any`, `multiple`, `boolean`)

## Notes

- OpenTDB text is requested with `encode=url3986` and decoded on the server.
- The client renders one question at a time and tracks score.
