POP & BLOOM PHOTOS
==================

The gift blocks on the counter use the photos listed in photos.json.

To add real photos:
1. Put square photos in this folder (JPG, about 400 x 400 pixels is plenty).
2. Add each file name to the right list in photos.json:
     "popcorn"  -> wrapped around the round popcorn tins (with a WOODEN CRATE band)
     "candy"    -> gift boxes
     "flowers"  -> gift boxes too (mixed in with candy)
     "baskets"  -> gift basket boxes
   Flower vases are 3D (they shatter when hit hard), so they don't use photos.
3. Any list left empty keeps the drawn picture.

Example:
  "flowers": ["roses-red.jpg", "tulips.jpg"],

Featured products on the counter come straight from woodencratepopcorn.com
(name, price and first photo). To change which products rotate, edit the
PRODUCTS list near the top of the game code in index.html. Use the product's
web address name (the part after /products/ in the store link).
