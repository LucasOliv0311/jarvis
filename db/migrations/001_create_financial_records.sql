CREATE TABLE financial_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  type TEXT NOT NULL CHECK (type IN ('expense', 'income')),
  amount NUMERIC(14, 2) NOT NULL CHECK (amount > 0),
  occurred_on DATE NOT NULL,
  description TEXT NOT NULL CHECK (btrim(description) <> ''),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
