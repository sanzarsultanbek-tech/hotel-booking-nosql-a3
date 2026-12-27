// Operation 1: Astana, 2 guests, 10-13 March 2027 (3 nights)
db.room_inventory.aggregate([
  { $match: { "hotel.city": "Astana", month: "2027-03",
      "roomType.capacity": { $gte: 2 },
      $and: [
        { nights: { $elemMatch: { date: ISODate("2027-03-10"), free: { $gte: 1 } } } },
        { nights: { $elemMatch: { date: ISODate("2027-03-11"), free: { $gte: 1 } } } },
        { nights: { $elemMatch: { date: ISODate("2027-03-12"), free: { $gte: 1 } } } } ] } },
  { $set: { stayPrice: { $sum: { $map: {
      input: { $filter: { input: "$nights", cond: { $and: [
        { $gte: ["$$this.date", ISODate("2027-03-10")] },
        { $lt:  ["$$this.date", ISODate("2027-03-13")] } ] } } },
      in: "$$this.price" } } } } },
  { $group: { _id: "$hotel._id", hotel: { $first: "$hotel" },
      fromPrice: { $min: "$stayPrice" } } },
  { $sort: { "hotel.ratingAvg": -1, fromPrice: 1 } },
  { $limit: 20 }
]);
