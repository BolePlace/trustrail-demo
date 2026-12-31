# TrustRail static security baseline

The demo is exported as static files. `public/_headers` contains host-compatible response headers for static hosts that support the `_headers` convention. They set a restrictive CSP, deny framing, disable MIME sniffing, limit referrers, and disable camera/microphone/geolocation permissions.

For hosts that do not process `_headers`, configure the same headers at the CDN or web-server layer. Next static export cannot enforce server response headers by itself. This demo has no real credentials, payments, private keys, production API tokens, or user authentication.
