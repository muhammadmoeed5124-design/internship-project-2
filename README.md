# Elite Auto Gallery — Backend API

Project 2 (Backend API Development) for the Elite Auto Gallery car dealership
site. This is a plain **Node.js** backend (no framework, no `npm install`
needed) that serves the inventory and enquiry data your `index.html` /
`script.js` frontend already talks about.

## Run it

```bash
node server.js
```

The API starts on `http://localhost:3000` (override with `PORT=xxxx`).

## Endpoints

| Method | Route              | Description                                  |
|--------|--------------------|-----------------------------------------------|
| GET    | `/api/health`      | Health check                                   |
| GET    | `/api/cars`        | List all cars. Filter with `?body=`, `?make=`, `?priceCategory=` |
| GET    | `/api/cars/:id`    | Get one car                                    |
| POST   | `/api/cars`        | Create a car (validated)                       |
| PUT    | `/api/cars/:id`    | Update a car (validated)                       |
| DELETE | `/api/cars/:id`    | Delete a car                                   |
| GET    | `/api/enquiries`   | List submitted enquiries                       |
| POST   | `/api/enquiries`   | Submit an enquiry (backs the "Enquire" buttons and contact form) |

### Car payload shape (POST/PUT)

```json
{
  "title": "Honda Civic",
  "make": "honda",
  "body": "sedan",
  "priceCategory": "over70",
  "price": 8000000,
  "specs": { "cc": 1800, "transmission": "Auto", "km": 5000 }
}
```

`body` must be one of `hatchback | sedan | suv | crossover`.
`priceCategory` must be one of `under70 | over70` (matching the price
checkboxes in your filters sidebar).

### Enquiry payload shape (POST)

```json
{ "name": "Ali", "email": "ali@example.com", "message": "Interested in the Alto", "carId": 1 }
```

`carId` is optional — omit it for a general contact-form enquiry rather than
a specific car.

## Status codes used

- `200` OK — successful GET/PUT
- `201` Created — successful POST
- `204` No Content — successful DELETE
- `400` Bad Request — failed validation or malformed JSON
- `404` Not Found — unknown car id or unknown route
- `500` Internal Server Error — anything unexpected

## Structure

```
server.js          entry point + router
data/cars.js        in-memory car "database"
data/enquiries.js   in-memory enquiries "database"
lib/validate.js      request validation ("never trust the client")
lib/http-helpers.js  JSON body parsing + response helper
```

## Why no Express?

To keep this runnable anywhere with zero setup (`node server.js` and
nothing else). If you'd rather use Express for the class assignment, swap
`lib/http-helpers.js` + the router in `server.js` for `express()`,
`app.use(express.json())`, and `express.Router()` — the controllers'
validation logic and status codes carry over unchanged.
