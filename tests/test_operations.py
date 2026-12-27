"""Run from the repository root with PyMongo installed and a replica-set URI."""
import os
from pathlib import Path
from uuid import uuid4
from datetime import datetime, timezone
from pymongo import MongoClient
from bson import json_util, ObjectId

data = Path(__file__).resolve().parents[1] / "data" / "samples"
c = MongoClient(os.environ.get("MONGODB_URI", "mongodb://127.0.0.1:27017/?replicaSet=rs0"),
                serverSelectionTimeoutMS=10000)
name = "hotel_a3_test_" + uuid4().hex
try:
 c.admin.command("ping")
 db = c[name]
 for collection in ['hotels','room_inventory','guests','bookings','reviews']:
  db[collection].insert_one(json_util.loads((data/(collection+'.json')).read_text(encoding='utf-8')))
 db.room_inventory.create_index([('roomType._id',1),('month',1)],unique=True)
 db.bookings.create_index('bookingNo',unique=True)
 db.reviews.create_index('bookingId',unique=True)
 dt=lambda s:datetime.fromisoformat(s).replace(tzinfo=timezone.utc)
 dates=[dt('2027-03-'+str(i)) for i in (10,11,12)]
 rid=ObjectId('66a1000000000000000000a1')
 hid=ObjectId('66a100000000000000000001')
 clauses=[{'nights':{'$elemMatch':{'date':d,'free':{'$gte':1}}}} for d in dates]
 match={'hotel.city':'Astana','month':'2027-03','roomType.capacity':{'$gte':2},'$and':clauses}
 pipeline=[{'$match':match},{'$set':{'stayPrice':{'$sum':{'$map':{'input':{'$filter':{'input':'$nights','cond':{'$and':[{'$gte':['$$this.date',dates[0]]},{'$lt':['$$this.date',dt('2027-03-13')]}]}}},'in':'$$this.price'}}}}},{'$group':{'_id':'$hotel._id','hotel':{'$first':'$hotel'},'fromPrice':{'$min':'$stayPrice'}}},{'$sort':{'hotel.ratingAvg':-1,'fromPrice':1}},{'$limit':20}]
 result=list(db.room_inventory.aggregate(pipeline))
 assert len(result)==1 and result[0]['fromPrice']==132000,result
 page=db.hotels.find_one({'_id':hid},{'name':1,'city':1,'address':1,'stars':1,'description':1,'amenities':1,'photos':1,'rating':1,'recentReviews':1,'roomTypes._id':1,'roomTypes.name':1,'roomTypes.capacity':1,'roomTypes.bedType':1,'roomTypes.basePrice':1})
 assert page and page['name']=='Steppe Crown Hotel'
 booking=json_util.loads((data/'bookings.json').read_text(encoding='utf-8'))
 booking['_id']=ObjectId(); booking['bookingNo']='HB-2027-900001'
 def reserve():
  with c.start_session() as session:
   def txn(s):
    r=db.room_inventory.update_one({'roomType._id':rid,'month':'2027-03','$and':clauses},{'$inc':{'nights.$[n].free':-1}},array_filters=[{'n.date':{'$gte':dates[0],'$lt':dt('2027-03-13')}}],session=s)
    if r.modified_count!=1: raise ValueError('SOLD_OUT')
    db.bookings.insert_one(dict(booking),session=s)
   session.with_transaction(txn)
 reserve()
 inv=db.room_inventory.find_one({'roomType._id':rid})
 free=[n['free'] for n in inv['nights'] if n['date'].replace(tzinfo=timezone.utc) in dates]
 assert free==[5,4,1],free
 # Force a sold-out night and verify no booking or inventory change
 db.room_inventory.update_one({'roomType._id':rid},{'$set':{'nights.$[n].free':0}},array_filters=[{'n.date':dates[2]}])
 before=db.room_inventory.find_one({'roomType._id':rid})
 try: reserve(); raise AssertionError('expected SOLD_OUT')
 except ValueError as e: assert str(e)=='SOLD_OUT'
 assert before==db.room_inventory.find_one({'roomType._id':rid})
 assert db.bookings.count_documents({'bookingNo':booking['bookingNo']})==1
 print("PASS: search 132000 KZT, booking, sold-out rollback, hotel page")
finally:
 c.drop_database(name)
 c.close()
