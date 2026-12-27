// Operation 2: one-time example on the seeded test database.
const booking = EJSON.parse(require("fs")
  .readFileSync("data/samples/bookings.json", "utf8"));
booking._id = ObjectId();
booking.bookingNo = "HB-2027-900001";
const session = db.getMongo().startSession();
try {
  const s = session.getDatabase(db.getName());
  session.startTransaction({ writeConcern: { w: "majority" } });
  const res = s.room_inventory.updateOne(
    { "roomType._id": ObjectId("66a1000000000000000000a1"),
      month: "2027-03", $and: [
        { nights: { $elemMatch: { date: ISODate("2027-03-10"), free: { $gte: 1 } } } },
        { nights: { $elemMatch: { date: ISODate("2027-03-11"), free: { $gte: 1 } } } },
        { nights: { $elemMatch: { date: ISODate("2027-03-12"), free: { $gte: 1 } } } }
      ] },
    { $inc: { "nights.$[n].free": -1 } },
    { arrayFilters: [ { "n.date": {
      $gte: ISODate("2027-03-10"), $lt: ISODate("2027-03-13")
    } } ] }
  );
  if (res.modifiedCount !== 1) throw new Error("SOLD_OUT");
  s.bookings.insertOne(booking);
  session.commitTransaction();
} catch (error) {
  try { session.abortTransaction(); } catch (_) {}
  throw error;
} finally {
  session.endSession();
}
