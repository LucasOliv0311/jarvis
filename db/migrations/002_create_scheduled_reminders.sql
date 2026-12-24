CREATE TABLE scheduled_reminders (
  id BIGSERIAL PRIMARY KEY,
  message TEXT NOT NULL CHECK (btrim(message) <> ''),
  scheduled_at TIMESTAMPTZ NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'reserved', 'sent', 'cancelled', 'failed')),
  attempt_count INTEGER NOT NULL DEFAULT 0 CHECK (attempt_count >= 0),
  last_attempt_at TIMESTAMPTZ,
  next_attempt_at TIMESTAMPTZ,
  last_error TEXT,
  reserved_at TIMESTAMPTZ,
  sent_at TIMESTAMPTZ,
  cancelled_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_scheduled_reminders_due
  ON scheduled_reminders (status, scheduled_at)
  WHERE status IN ('pending', 'reserved');

CREATE INDEX idx_scheduled_reminders_pending_order
  ON scheduled_reminders (scheduled_at, id)
  WHERE status = 'pending';
