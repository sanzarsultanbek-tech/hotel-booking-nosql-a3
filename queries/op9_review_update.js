// Operation 9: keep rating (Computed) and the last 5 reviews (Subset) current
db.hotels.updateOne(
  { _id: ObjectId("66a100000000000000000001") },
  [ { $set: {
        "rating.sum":   { $add: ["$rating.sum", 4] },
        "rating.count": { $add: ["$rating.count", 1] },
        recentReviews:  { $slice: [ { $concatArrays: [
          [ { reviewId: ObjectId("66d4000000000000000000b2"), displayName: "Arman",
              rating: 4, text: "Good value.", createdAt: ISODate("2026-12-27") } ],
          "$recentReviews" ] }, 5 ] } } },
    { $set: { "rating.avg": { $round: [
        { $divide: ["$rating.sum", "$rating.count"] }, 2 ] } } } ]
);
