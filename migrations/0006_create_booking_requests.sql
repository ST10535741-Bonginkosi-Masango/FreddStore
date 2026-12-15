CREATE TABLE booking_requests (
  id TEXT PRIMARY KEY NOT NULL,
  access_token_hash TEXT NOT NULL,
  submission_key TEXT NOT NULL UNIQUE,
  product_slug TEXT NOT NULL,
  product_name TEXT NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity BETWEEN 1 AND 20),
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  customer_message TEXT NOT NULL DEFAULT '',
  consent_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  status TEXT NOT NULL DEFAULT 'requested'
    CHECK (status IN ('requested', 'reviewing', 'accepted', 'declined', 'fulfilled', 'cancelled')),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_booking_requests_created_at ON booking_requests(created_at DESC);
CREATE INDEX idx_booking_requests_status ON booking_requests(status);
