# paylinq-checkout

PayLinq's hosted checkout page: a customer opens a payment link
(`/pay/<linkId>`), and the page creates a payment attempt through the PayLinq API.

**Synthetic demo app.** There is no real payment provider behind it. The API
call is simulated, and every key and URL is a fake placeholder
(`*.paylinq.example`, `plq_*_FAKE_*`).

## Environment variables

| Name | Where it's read | Purpose |
| --- | --- | --- |
| `PAYLINQ_API_BASE_URL` | server | Base URL of the PayLinq API (live or sandbox) |
| `PROVIDER_SECRET_KEY` | server | Provider secret key used when creating attempts |
| `NEXT_PUBLIC_PROVIDER_PUBLISHABLE_KEY` | browser | Provider publishable key used to tokenise card details |

## Run locally

```bash
cp .env.example .env.local
npm install
npm run dev
```

Then open http://localhost:3000.
