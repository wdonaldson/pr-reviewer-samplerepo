# Architecture

The orders service answers the screen over JSON. Every route needs a signed-in user; a customer reads and changes only their own orders, and staff read all of them.

The invoicing service turns an order's lines into an invoice total. The nightly job reads the database and writes one totals file a day.

Money is whole cents everywhere. A migration is one numbered file in `db/migrations` and is never edited after it is released.

## Who calls what

The screen calls the orders service. The orders service calls the payments provider when an order is paid and the invoicing service when an invoice is asked for. The nightly job reads the database directly and calls nothing.
