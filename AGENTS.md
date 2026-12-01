# Project rules
- Catalog lives in `products` table; seeded rows use `image_key` mapped to bundled assets in src/lib/coroaImages.ts, uploads set `image_url`. Why: keep original photos without re-uploading.
- Orders are created only via `create_order` RPC (security definer) with a client_token for idempotency; anon has no direct table access. Why: protect customer data and avoid duplicates on refresh.
- Storage bucket `coroas` is private (workspace blocks public buckets); images use 10-year signed URLs stored in the row.
- Admin role assigned by trigger on signup for the configured admin email; roles in `user_roles`.
- Completed orders use a dedicated paginated admin query and integer-cent totals from order prices, so the history and sum are not truncated by the active-orders limit.
- Client tracking reads limited order and delivery fields through a token-scoped RPC; delivery times display in America/Sao_Paulo so clients see the local delivery time consistently.
- Ready-order shortcuts reuse the admin orders cache and select orders by number, so status updates refresh the shortcuts without a separate selection flow.
- Admin order edits patch only tribute and scheduled-delivery fields and read back the saved row, preserving price, customer identity, status and tracking token.
- Order deletion uses a shared confirmation control under existing admin-only RLS, verifies the deleted ID, and refreshes all order caches so shortcuts and completed totals stay consistent.
