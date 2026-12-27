// Operation 3: hotel page = one document, found by _id
db.hotels.findOne(
  { _id: ObjectId("66a100000000000000000001") },
  { name: 1, city: 1, address: 1, stars: 1, description: 1, amenities: 1,
    photos: 1, rating: 1, recentReviews: 1,
    "roomTypes._id": 1, "roomTypes.name": 1, "roomTypes.capacity": 1,
    "roomTypes.bedType": 1, "roomTypes.basePrice": 1 }
);
