// Run from the repository root against a fresh demo database.
if (db.getName() !== "hotel_booking_a3_demo") {
  throw new Error("Select hotel_booking_a3_demo before seeding.");
}
const fs = require("fs");
const names = ["hotels", "room_inventory", "guests", "bookings", "reviews"];
for (const name of names) {
  if (db.getCollection(name).countDocuments({}) !== 0) {
    throw new Error("Collection is not empty: " + name);
  }
}
for (const name of names) {
  const doc = EJSON.parse(fs.readFileSync("data/samples/" + name + ".json", "utf8"));
  db.getCollection(name).insertOne(doc);
}
db.room_inventory.createIndex({ "hotel.city": 1, month: 1, "roomType.capacity": 1 });
db.room_inventory.createIndex({ "roomType._id": 1, month: 1 }, { unique: true });
db.room_inventory.createIndex({ "hotel._id": 1, month: 1 });
db.guests.createIndex({ email: 1 }, { unique: true });
db.bookings.createIndex({ "guest._id": 1, checkIn: -1 });
db.bookings.createIndex({ "hotel._id": 1, checkIn: 1, status: 1 });
db.bookings.createIndex({ "hotel._id": 1, checkOut: 1, status: 1 });
db.bookings.createIndex({ bookingNo: 1 }, { unique: true });
db.reviews.createIndex({ hotelId: 1, createdAt: -1 });
db.reviews.createIndex({ bookingId: 1 }, { unique: true });
print("Seeded demo collections and indexes.");
