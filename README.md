# Contoso Orders

A small, made-up order service used as sample data for trying out pull request tools. Nothing here is a real product.

- Money is always whole cents (`src/money.ts`).
- Every customer route takes the customer from the session (`src/auth.ts`), never from the request.
- `src/db.ts` is a thin wrapper; pass values as parameters.
