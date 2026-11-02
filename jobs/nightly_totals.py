"""Writes one line a day for each customer: the number of orders and their total in cents."""

import csv
import sqlite3
import sys
from datetime import date


def totals(connection: sqlite3.Connection, day: str) -> list[tuple[str, int, int]]:
    rows = connection.execute(
        """
        SELECT o.customer_id, COUNT(DISTINCT o.id), COALESCE(SUM(l.quantity * l.unit_price_cents), 0)
        FROM orders o JOIN order_lines l ON l.order_id = o.id
        WHERE substr(o.created_at, 1, 10) = ? AND o.status != 'cancelled'
        GROUP BY o.customer_id
        ORDER BY o.customer_id
        """,
        (day,),
    )
    return [(customer, int(count), int(cents)) for customer, count, cents in rows]


def main(path: str, out: str) -> None:
    day = date.today().isoformat()
    with sqlite3.connect(path) as connection, open(out, "w", newline="") as handle:
        writer = csv.writer(handle)
        writer.writerow(["customer_id", "orders", "total_cents"])
        writer.writerows(totals(connection, day))


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
