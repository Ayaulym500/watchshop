# API Documentation (v1)

Base URL: `http://localhost:5000/api`

## Auth

### Register
`POST /auth/register`
```json
{ "name":"Nurhan", "email":"user@watchshop.test", "password":"User123!" }
```

### Login
`POST /auth/login`
```json
{ "email":"user@watchshop.test", "password":"User123!" }
```
Response:
```json
{ "token":"<JWT>", "user": { "id":"...", "name":"...", "role":"user" } }
```

### Me
`GET /auth/me` (Bearer token)

---

## Watches

### List (search/filter/sort/pagination)
`GET /watches?search=seiko&brand=Seiko&minPrice=200&maxPrice=2000&sort=price&order=asc&page=1&limit=8`

### Create (admin)
`POST /watches`
```json
{
  "name": "Seiko 5 Sports",
  "brand": "Seiko",
  "price": 299,
  "gender": "unisex",
  "movement": "automatic",
  "caseMaterial": "stainless steel",
  "waterResistance": 100,
  "stock": 12,
  "images": ["https://.../1.jpg"],
  "specs": { "caseSize": 42, "strap": "steel", "color": "black" }
}
```

### Increase/Decrease stock (admin) — $inc
`PATCH /watches/:id/stock/inc`
```json
{ "amount": -1 }
```

### Add/remove images (admin) — $push / $pull
`PATCH /watches/:id/images`
```json
{ "add": ["https://.../new.jpg"], "remove": ["https://.../old.jpg"] }
```

### Add review (user) — embedded document inside Watch
`POST /watches/:id/reviews`
```json
{ "rating": 5, "comment": "Nice watch!" }
```

---

## Orders

### Create order (user)
`POST /orders`
```json
{
  "items": [
    { "watchId":"...", "qty": 2 }
  ],
  "shipping": { "address":"Astana", "city":"Astana", "country":"KZ", "postalCode":"010000" }
}
```

---

## Stats (aggregation)

### Sales by brand
`GET /stats/sales-by-brand`

Returns revenue/units grouped by brand using `$lookup + $unwind + $group + $sort`.

### Top watches
`GET /stats/top-watches`

Returns top watches by units sold, plus watch fields from `$lookup`.
