# Architecture

The orders service answers the screen over JSON. Every route needs a signed-in user; a customer reads and changes only their own orders, and staff read all of them.

The invoicing service turns an order's lines into an invoice total. The nightly job reads the database and writes one totals file a day.

Money is whole cents everywhere. A migration is one numbered file in `db/migrations` and is never edited after it is released.
