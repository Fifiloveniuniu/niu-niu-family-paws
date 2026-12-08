# Customer reservations

Owner direction, 2026-12-08: after Google sign-in, customer submission confirms automatically when verified resources are available. The same lifecycle applies to boarding and staff-limited services. This follow-up is authorized; it is not yet implemented by the marketing redesign.

## Customer flow

1. Enter pet information in Pricing. Show the current published estimate and highlight the exact matching table row.
2. Continue to booking. Keep the draft in the current browser session through Google sign-in; keep pet details out of URLs. The return destination must pass the existing same-origin app-route validation.
3. Select or create an owned pet, choose a published service, choose dates/times and a configured location/resource. Recalculate the quote on the server; the marketing estimate is not authoritative.
4. Check actual room/staff/equipment availability and acquire a server-issued temporary hold atomically. Show the held resource, exact dates/times and remaining hold time before enabling confirmation.
5. On customer submit, atomically verify identity/ownership, hold owner/expiry, current resource schedule/capacity, quote version and applicable funding rules, then consume the hold and create one confirmed booking. An idempotency key makes unknown-result retries safe.
6. On expiry, cancellation or incompatible detail changes, release the hold and require another availability check. Refreshing the page must not restart its expiry. Do not imply an expired reservation is still secured.

## Capacity and availability

Boarding uses the existing house timezone, room capacity/species rules, turnover checks and pet overlap checks. Temporary holds and permanent bookings must share the same capacity lock so administrator scheduling and customer confirmation cannot overbook each other.

Other services need administrator-configured duration, staff requirements, resource/equipment requirements, capacity, working hours, timezones and closures. Missing configuration means no bookable slots; do not derive duration or staff requirements from a free-text price label. Confirmation must reserve every required resource together, with rollback if any requirement is unavailable. Cancelled bookings release resources consistently.

## Truthful demand and countdown

Show only a real aggregate of distinct other active, authenticated booking attempts for the same service/resource pool and overlapping time. Exclude the current customer, expired holds, duplicate tabs/retries and completed/cancelled attempts. Return only the aggregate, not another customer's identity, pet or exact booking details. If a current count cannot be obtained, hide it rather than inventing a number.

A countdown derives from server time and the actual hold expiry. Display the actual deadline; never reset it for marketing urgency or extend it on polling/refresh. Explain availability normally even when no one else is attempting to book.

## Decisions still pending

- Temporary hold duration: owner was asked 5, 10 or 15 minutes; no answer yet.
- Whether the existing prepaid boarding-day requirement remains, or booking may confirm before payment. Automatic confirmation was explicitly answered; do not ask that again.

Service-specific staffing/duration data can be entered through configuration, without invented default business rules. Existing production payment/deduction restrictions remain until the payment decision and supporting implementation are complete.

## Verification

Test competing customer/admin writes, overlapping holds, exhausted staff/equipment capacity, expiry/release, reload and duplicate-tab behavior, idempotent retries, stale prices, unauthorized ownership, configured timezone/DST boundaries, unavailable network responses, six languages and phone/desktop usability. Verify a real Google sign-in continuation locally without using production records as test data.
