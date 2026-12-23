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

export async function listFinancialRecords(pool) {
  const result = await pool.query(
    `SELECT ${RECORD_COLUMNS}
     FROM financial_records
     ORDER BY created_at ASC, id ASC`,
  );

  return result.rows;
}
