# AI features and architecture (Part 3)

## 3.1 Recommendation engine

Implemented in `server/src/services/recommender.js` as pure functions (no DB calls), exposed at `GET /api/recommendations`.
It is a hybrid of two classical techniques, so it works with no model training and degrades gracefully.

1. **Profile (content-based).** From the tenant's past requests we build weighted preferences: each request contributes its
   property's city, type, amenities, price and bedrooms with a weight by outcome (Accepted 3, Pending 2, Rejected 0.5).
   Saved preferences (cities, types, budget range, bedrooms) are added as strong signals. A candidate property scores
   `0.35·city + 0.15·type + 0.25·price-fit + 0.10·bedrooms + 0.15·amenities`. Price fit is 1 inside the stated budget and decays smoothly outside it;
   without a budget it is a Gaussian around the weighted mean rent of properties the tenant engaged with.
2. **Item-item collaborative filtering.** From all tenants' requests we build a tenant × property matrix and compute cosine
   similarity between properties (co-requested properties are similar). A candidate's CF score is the weighted average
   similarity to the properties this tenant requested. This surfaces "tenants who requested X also requested this".
3. **Blend.** `0.6·content + 0.4·CF + 0.05·popularity`. If there is no CF signal, content alone is used.
4. **Cold start.** A tenant with no history and no preferences gets popularity-ranked properties.
5. Already-requested and unavailable properties are excluded, and every result carries human-readable reasons shown in the UI.

At larger scale: precompute the item-similarity matrix in a nightly job (store in MongoDB/Redis), then serve from cache;
move to matrix factorisation (ALS) or an embedding model once there are enough interactions; add implicit signals (views, saves).

## 3.2 AI-generated descriptions

`POST /api/ai/description` (Landlord only, rate limited to 10/min) calls Gemini's `generateContent` REST API from the server
(`server/src/services/gemini.js`). The API key never reaches the browser. A system instruction fixes style and length and forbids
inventing amenities; landlord input is passed as data, not instructions. Timeouts (20 s), quota (429) and blocked-content cases are
mapped to clear messages. The generated text fills an editable textarea, so the landlord always has the final say.

## 3.3 Conceptual architecture for AI integration

```
React SPA ──HTTPS──> Express API ──> MongoDB (users, properties, requests)
                         │
                         ├──> Gemini API         (generation; server-side key, timeout, rate limit)
                         └──> Recommender        (in-process today; worker + cache at scale)
```

- **Model training.** Today there is none: the recommender is classical and computed on request. At scale, run training/similarity
  computation as an offline job (cron/queue worker) reading interactions, writing similarity tables or embeddings to a store the API reads.
  Keep the model behind a stable interface (`recommend(tenant)`), so it can become a separate service without touching the frontend.
- **Endpoint exposure.** AI is exposed only through authenticated, role-checked, validated endpoints. Third-party keys stay on the
  server; per-route rate limits protect cost and quota.
- **Latency management.** Generation (seconds) is user-triggered with a visible progress state and a hard timeout; the form stays usable.
  Recommendations are cheap (O(candidates × history)) now; later cache per tenant with short TTL and invalidate on new requests.
  Long-running or batch AI work belongs on a job queue with polling or WebSocket/SSE updates rather than holding HTTP requests open.
- **Reliability and cost.** Graceful failure (feature off if no key, clear errors), retries with backoff for 5xx from the provider, request
  logging and usage metrics, and a prompt-version constant so output quality can be tracked.
- **Safety.** Prompt-injection resistance (input treated as data, bounded length), output length cap, no PII sent to the model.
