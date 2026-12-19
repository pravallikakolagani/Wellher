# WellHer Shared API Contracts

Base URL (local): `http://localhost:5000/api`
All requests and responses use JSON (except image uploads to `/api/nutriher/scanner/analyze`, which use `multipart/form-data`).

## Authentication Convention
Protected endpoints expect a Supabase user access token:
```http
Authorization: Bearer <supabase-access-token>
```

## Shared Error Format
```json
{
  "error": "Human-readable error message"
}
```

## Health Check
- `GET /api/health` — Returns service status, `supabaseConfigured`, and `visionAiConfigured`.

## Module Prefixes
- `/api/nutriher/*` — Developer 1 (`pravallikakolagani`)
- `/api/femtech/*` — Developer 2 (`oggushivani`) — currently `GET /api/femtech/status`
- `/api/mental-wellbeing/*` — Developer 3 (`mahathikanneboina-rgb`) — currently `GET /api/mental-wellbeing/status`

## NutriHer Endpoints

### Public Catalog & Planning Helpers
- `GET /api/nutriher/foods?search=&category=&dietary_type=&region=&budget_only=true`
- `GET /api/nutriher/substitutions?search=`
- `POST /api/nutriher/smart-plan` — `{ "calorie_goal": 2000, "dietary_preference": "vegetarian" }`
- `POST /api/nutriher/budget-meals` — `{ "budget_inr": 150, "dietary_preference": "vegetarian" }`
- `POST /api/nutriher/pantry/suggest` — `{ "ingredients": ["rice", "toor dal", "tomato"] }`
- `POST /api/nutriher/scanner/analyze` — `multipart/form-data` with `image` file and optional `hint` text (e.g. `"rice, dal, vegetables"`)

### Authenticated User Endpoints
- `GET /api/nutriher/profile` | `PUT /api/nutriher/profile`
- `GET /api/nutriher/diary?date=YYYY-MM-DD`
- `POST /api/nutriher/diary` | `PUT /api/nutriher/diary/:id` | `DELETE /api/nutriher/diary/:id`
- `GET /api/nutriher/water?date=YYYY-MM-DD` | `POST /api/nutriher/water` | `DELETE /api/nutriher/water/:id`
- `GET /api/nutriher/meal-plans?start_date=&end_date=` | `POST /api/nutriher/meal-plans` | `DELETE /api/nutriher/meal-plans/:id`
- `GET /api/nutriher/history?days=7`
- `GET /api/nutriher/gaps?date=YYYY-MM-DD`
- `GET /api/nutriher/pantry` | `POST /api/nutriher/pantry` | `DELETE /api/nutriher/pantry/:id`
- `GET /api/nutriher/scanner/history` | `PUT /api/nutriher/scanner/:id`
