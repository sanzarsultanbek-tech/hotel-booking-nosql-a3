# Hotel Booking Platform

Advanced Databases (NoSQL), Assignment 3, BDA-2511

Sanzhar Sultanbek and Eraly Erkin

## Contents

- docs/a3/ — ERD and CRD in PNG and editable draw.io formats
- data/samples/ — one MongoDB Extended JSON sample per collection
- queries/ — search, booking, hotel page and review cache examples
- scripts/seed.js — seed a fresh demo database and create indexes
- tests/ — equivalent PyMongo checks and recorded local results

## Run the examples

Use a local MongoDB replica set. From the repository root in mongosh, select a fresh database named hotel_booking_a3_demo and run:

    use hotel_booking_a3_demo
    load("scripts/seed.js")
    load("queries/op1_search.js")
    load("queries/op3_hotel_page.js")
    load("queries/op2_book.js")

The booking example is intended to run once per seed. It covers one month and one room. Cross-month bookings need all affected buckets updated in one transaction. The review update is illustrative and must be paired with inserting a unique review in a transaction.

## Reproduce the checks

Install PyMongo, set MONGODB_URI to a local replica-set URI, and run:

    python tests/test_operations.py

The test creates and removes a randomly named test database. The recorded run used MongoDB 9.0.9. Equivalent PyMongo operations were tested; mongosh scripts were not directly executed. Sample documents are illustrative excerpts, not a complete referentially consistent dataset.
