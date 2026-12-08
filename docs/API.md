# API status

There is no public OneAPI Hub API in this foundation phase. No endpoint should
be presented to clients as operational, and there are no OneAPI keys, usage
records, pricing, or supported model endpoints yet.

The eventual API contract should document authentication, key scopes,
project binding, supported capability/model combinations, request and response
schemas, streaming, rate limits, request IDs, error codes, usage accounting,
and explicit paid-use consent. It must authenticate and authorize the OneAPI
key before forwarding a request to an internal gateway or provider adapter.
