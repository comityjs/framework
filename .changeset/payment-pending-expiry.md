---
"@comity/payment": minor
---

Additive contract change (ADR-037 §5 rule C-11, pending-expiry reformulation): a new optional capability
`PaymentCapabilities.pendingExpiry?: PaymentPendingExpiry` (exported type). It declares a merchant-configured expiry of an
UNPAID order: `configuredSeconds` (a finite integer greater than zero, sent by the adapter on every applicable creation),
`startsAt: "order_creation"`, `immutable: true`, `appliesTo: "unpaid_pending"`, `processing: "not_expired"` and
`transition: "asynchronous"`. Absence means the provider does not declare it, so existing bindings keep their behaviour.

It is independent of `incompleteResolution`, which keeps its meaning (`false`, `cancel`, or the documented terminal `expiry`
with `maxSeconds`) and is not extended. `pendingExpiry` is NOT an incomplete-resolution mechanism: it never establishes that
an attempt is resolved, that an order has become `failed`, financial finality, or a time bound for reconciliation, and it
never authorizes Capture in production. Rule C-11 is now satisfied for an asynchronous initiation by an
`incompleteResolution` other than `false` OR a valid `pendingExpiry`. The validator rejects an invalid `configuredSeconds`,
any other value of the fixed members, any unrecognized member (so no maximum delay or deadline can be declared), a non-object
value, and `pendingExpiry` declared together with `incompleteResolution: { kind: "expiry" }` (a provider that documents a
terminal deadline declares that deadline instead). The provider's accepted range is checked by the adapter that sends the
value, not by this declaration. No consumer change is required.
