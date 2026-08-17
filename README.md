# دفتر (Daftar)

A small literary blog: ASP.NET Core Web API + Next.js. Auth is JWT, data lives in PostgreSQL, and the API runs in Docker.

```
Frontend (Next.js :3000)  →  Backend (:8080)  →  PostgreSQL
```

## Stack

| Layer | Choice |
| --- | --- |
| API | ASP.NET Core 10, EF Core, JWT |
| Database | PostgreSQL 16 |
| Frontend | Next.js 15, React 19, Tailwind, Markdown |
| Tests | xUnit + EF InMemory |

The API keeps HTTP in controllers and business rules in services (`IBlogPostService`, `IAuthService`, `ICommentService`, `ITagService`, `IImageStorageService`). Post bodies are Markdown strings; the Next.js app renders them (sanitized) and still shows older plain-text posts. Tags are a many-to-many relation: send names on create/update, filter the public list with `?tag=slug`. Uploaded images are resized (max 1600px) and stored as WebP.

## Layout

```
Backend/      ASP.NET Core API, Docker, tests (project name: Blog.Api)
Frontend/     Next.js app
```

## Run with Docker (API + database)

From `Backend/`:

```bash
cp .env.example .env
# edit POSTGRES_PASSWORD and JWT_KEY (at least 32 characters)
docker compose up --build
```

- API: [http://localhost:8080](http://localhost:8080)
- Swagger: [http://localhost:8080/swagger](http://localhost:8080/swagger)
- Health: [http://localhost:8080/health](http://localhost:8080/health)

If a Postgres volume already exists, keep the **same** password in `.env` or remove the volume and start clean.

## Frontend

From `Frontend/`:

```bash
cp .env.example .env.local
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) (not `127.0.0.1` if CORS ever looks wrong).

## Tests

```bash
cd Backend
dotnet test Blog.Api.sln
```

## Configuration

Secrets stay out of git.

| Variable | Where | Purpose |
| --- | --- | --- |
| `POSTGRES_PASSWORD` | `Backend/.env` | Postgres + API connection |
| `JWT_KEY` | `Backend/.env` | Token signing (≥ 32 chars) |
| `ADMIN_EMAIL` | `Backend/.env` | This account becomes Admin on login |
| `NEXT_PUBLIC_API_URL` | `Frontend/.env.local` | Browser/API base URL |
| `NEXT_PUBLIC_SITE_URL` | `Frontend/.env.local` | Canonical site URL for sitemap, robots, Open Graph |

For `dotnet run` without Docker, set user secrets:

```bash
cd Backend
dotnet user-secrets set "ConnectionStrings:DefaultConnection" "Host=localhost;Port=5433;Database=MyBlogDb;Username=postgres;Password=..."
dotnet user-secrets set "Jwt:Key" "at-least-32-characters-secret-key!"
```

## API surface

| Method | Path | Auth |
| --- | --- | --- |
| POST | `/api/auth/register` | no (10 / minute / IP) |
| POST | `/api/auth/login` | no (10 / minute / IP) |
| GET | `/api/blog?page&pageSize&search&tag` | no (published only) |
| GET | `/api/blog/mine` | yes (own posts + drafts) |
| GET | `/api/blog/{id}` | published, or author/admin for drafts |
| GET | `/api/blog/by-slug/{slug}` | published, or author/admin for drafts |
| POST | `/api/blog` | yes |
| PUT | `/api/blog/{id}` | author or admin |
| DELETE | `/api/blog/{id}` | author or admin |
| GET/POST | `/api/blog/{postId}/comments` | POST yes |
| DELETE | `/api/blog/{postId}/comments/{id}` | comment author, post author, or admin |
| PUT | `/api/blog/{postId}/comments/{id}` | comment author, post author, or admin |
| GET | `/api/tags` | no |
| POST | `/api/uploads` | yes (jpg/png/webp, 2 MB, resized to WebP, 15 / minute) |
| GET | `/health` | no |
