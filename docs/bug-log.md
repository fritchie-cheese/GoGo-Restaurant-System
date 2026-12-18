# Geek Restaurant — Bug Log

## BUG-001: ERPNext hostname cannot resolve

- **Component:** Kong CE / ERPNext integration
- **Date:** October 22, 2026
- **Status:** Open
- **Issue:** Requests through Kong return HTTP 503 with `name resolution failed`. Direct requests to ERPNext fail with `curl: (6) Could not resolve host`. The browser reports `DNS_PROBE_FINISHED_NXDOMAIN`.
- **Expected:** Kong forwards requests to ERPNext and receives an API response.
- **Actual:** The upstream hostname cannot be resolved.
- **Next action:** Verify the Cloudflare Tunnel and obtain the current URL from the ERPNext owner.
- **Retest:** Test the direct ERPNext endpoint, then test through Kong.
- **Lesson learned:** Verify upstream DNS and connectivity before troubleshooting gateway configuration.
