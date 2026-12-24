const RECORD_COLUMNS = `
  id,
  type,
  amount::text AS amount,
  occurred_on::text AS occurred_on,
  description,
  created_at
`;

export async function createFinancialRecord(pool, { type, amount, occurredOn, description }) {
  const result = await pool.query(
    `INSERT INTO financial_records (type, amount, occurred_on, description)
     VALUES ($1, $2, $3, $4)
     RETURNING ${RECORD_COLUMNS}`,
    [type, amount, occurredOn, description],
  );

  return result.rows[0];
}

export async function getFinancialRecordById(pool, id) {
  const result = await pool.query(
    `SELECT ${RECORD_COLUMNS}
     FROM financial_records
     WHERE id = $1`,
    [id],
  );

  return result.rows[0] ?? null;
}

export async function getMonthlyFinancialSummary(pool, { year, month }) {
  const startDate = `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-01`;
  const nextMonth = month === 12
    ? { year: year + 1, month: 1 }
    : { year, month: month + 1 };
  const endDate = `${String(nextMonth.year).padStart(4, '0')}-${String(nextMonth.month).padStart(2, '0')}-01`;

  const result = await pool.query(
    `SELECT
       COALESCE(SUM(amount) FILTER (WHERE type = 'income'), 0)::text AS income,
       COALESCE(SUM(amount) FILTER (WHERE type = 'expense'), 0)::text AS expense,
       (COALESCE(SUM(amount) FILTER (WHERE type = 'income'), 0)
        - COALESCE(SUM(amount) FILTER (WHERE type = 'expense'), 0))::text AS balance
     FROM financial_records
     WHERE occurred_on >= $1::date AND occurred_on < $2::date`,
    [startDate, endDate],
  );

  const row = result.rows[0];
  return {
    income: normalizeSummaryAmount(row.income),
    expense: normalizeSummaryAmount(row.expense),
    balance: normalizeSummaryAmount(row.balance),
  };
}

function normalizeSummaryAmount(value) {
  const [integerPart, fractionPart = ''] = String(value ?? '0').split('.');
  const normalizedInteger = integerPart.replace(/^0+(?=\d)/, '') || '0';
  return `${normalizedInteger}.${fractionPart.padEnd(2, '0').slice(0, 2)}`;
}

export async function listFinancialRecords(pool) {
  const result = await pool.query(
    `SELECT ${RECORD_COLUMNS}
     FROM financial_records
     ORDER BY created_at ASC, id ASC`,
  );

  return result.rows;
}
