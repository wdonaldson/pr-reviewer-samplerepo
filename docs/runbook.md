# Runbook

For the person on call. Everything here reads; nothing here changes an order.

## Start the service

Set the settings in the environment, then start it:

```
export PORT=8080
export DATABASE_URL=<the database address from the team vault>
export PAYMENTS_API_KEY=<the key from the team vault>
npm ci && npm test
```

The settings are never written into a file in this repository.

## The calls you will use

List the orders of one customer, signed in as that customer:

```
curl -H "Authorization: Bearer <your session token>" https://orders.contoso.example/api/orders
```

Read one order:

```
curl -H "Authorization: Bearer <your session token>" https://orders.contoso.example/api/orders/ord_example
```

## When orders stop arriving

1. Open the dashboard and look at the request rate. A flat line means the service is down; a falling line means the screen cannot reach it.
2. Check the last deploy. If it was within the hour, roll it back first and ask questions after.
3. Check the database: the number of connections, and the age of the oldest running statement.
4. Check the payments provider's status page. A paid order that stays open means the provider is slow.

## Who to call

The order service team is reachable through the on-call rota. A customer's address, such as `jane.doe@example.com`, is an example only; use the customer's id when you write a ticket.
