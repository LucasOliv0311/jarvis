export async function createScheduledReminder(pool, { message, scheduledAt }) {
  const result = await pool.query(
    `INSERT INTO scheduled_reminders (message, scheduled_at)
     VALUES ($1, $2)
     RETURNING id, message, scheduled_at::text AS scheduled_at, status, attempt_count`,
    [message, scheduledAt],
  );
  return result.rows[0];
}

export async function listPendingReminders(pool) {
  const result = await pool.query(
    `SELECT id, message, scheduled_at::text AS scheduled_at, status
     FROM scheduled_reminders
     WHERE status = 'pending'
     ORDER BY scheduled_at ASC, id ASC`,
  );
  return result.rows;
}

export async function cancelScheduledReminder(pool, id) {
  const result = await pool.query(
    `UPDATE scheduled_reminders
     SET status = 'cancelled', cancelled_at = NOW(), updated_at = NOW()
     WHERE id = $1 AND status = 'pending'
     RETURNING id, message, scheduled_at::text AS scheduled_at, status`,
    [id],
  );
  return result.rows[0] ?? null;
}

export async function claimDueReminder(pool, { now = new Date(), reservationTimeoutSeconds = 300 } = {}) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    await client.query(
      `UPDATE scheduled_reminders
       SET status = 'pending', reserved_at = NULL, updated_at = NOW()
       WHERE status = 'reserved'
         AND reserved_at IS NOT NULL
         AND reserved_at < NOW() - ($1 * INTERVAL '1 second')`,
      [reservationTimeoutSeconds],
    );

    const result = await client.query(
      `UPDATE scheduled_reminders
       SET status = 'reserved', reserved_at = NOW(), updated_at = NOW()
       WHERE id = (
         SELECT id
         FROM scheduled_reminders
         WHERE status = 'pending'
           AND scheduled_at <= $1::timestamptz
           AND (next_attempt_at IS NULL OR next_attempt_at <= $1::timestamptz)
         ORDER BY scheduled_at ASC, id ASC
         FOR UPDATE SKIP LOCKED
         LIMIT 1
       )
       RETURNING id, message, scheduled_at::text AS scheduled_at, status, attempt_count`,
      [now.toISOString()],
    );

    await client.query('COMMIT');
    return result.rows[0] ?? null;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

export async function markReminderSent(pool, id) {
  const result = await pool.query(
    `UPDATE scheduled_reminders
     SET status = 'sent', sent_at = NOW(), updated_at = NOW(), last_error = NULL
     WHERE id = $1 AND status = 'reserved'
     RETURNING id, status`,
    [id],
  );
  return result.rows[0] ?? null;
}

export async function markReminderFailed(pool, { id, error, maxAttempts = 3, retryDelaySeconds = 60 }) {
  const result = await pool.query(
    `UPDATE scheduled_reminders
     SET attempt_count = attempt_count + 1,
         last_attempt_at = NOW(),
         next_attempt_at = CASE
           WHEN attempt_count + 1 < $2 THEN NOW() + ($3 * INTERVAL '1 second')
           ELSE NULL
         END,
         status = CASE
           WHEN attempt_count + 1 < $2 THEN 'pending'
           ELSE 'failed'
         END,
         reserved_at = NULL,
         last_error = $4,
         updated_at = NOW()
     WHERE id = $1 AND status = 'reserved'
     RETURNING id, status, attempt_count, next_attempt_at::text AS next_attempt_at`,
    [id, maxAttempts, retryDelaySeconds, String(error?.message ?? error).slice(0, 500)],
  );
  return result.rows[0] ?? null;
}
