# Final Project Report (Template)

> Replace placeholders with your info and export to PDF/DOCX.

## Cover Page
- **Course:** Advanced Databases (NoSQL)
- **Department:** (your department)
- **Topic:** Online shop of wrist watches
- **Student(s):** (name(s))
- **Group:** (group)
- **Instructor:** (name)
- **Date:** (date)

## 1. Project Overview
Explain the idea and main features.

## 2. System Architecture
Client (HTML/CSS/JS) -> REST API (Express) -> MongoDB.
Include a simple diagram (screenshot).

## 3. Database Schema (Collections)
Describe:
- Users (referenced by orders/reviews)
- Watches (contains embedded reviews; also referenced from orders)
- Orders (embedded items array; references user)

Explain embedded vs referenced decisions.

## 4. MongoDB Queries (CRUD + Advanced Updates)
Provide example queries or API requests, including:
- `$set`, `$inc`, `$push`, `$pull`, positional operators.

## 5. Aggregations
Show pipelines used in:
- Sales by brand
- Top watches

Explain business meaning.

## 6. Indexing & Optimization
List indexes and justify:
- Watch: compound index, text index
- Order: compound index for user history

## 7. API Documentation
Reference `API.md`, add request/response screenshots.

## 8. Frontend Pages
Minimum 4 pages:
- Catalog, Product, Cart, Login, Orders, Admin

## 9. Conclusion
What you learned, challenges, future improvements.
