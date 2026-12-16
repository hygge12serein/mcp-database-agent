import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  // Add SSL settings if connecting to a cloud provider like RDS/Supabase
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

/**
 * Retrieves lists of tables, columns, and primary keys for schema reflection.
 */
export async function getDbSchema() {
  const query = `
    SELECT 
      table_name, 
      column_name, 
      data_type, 
      is_nullable
    FROM 
      information_schema.columns
    WHERE 
      table_schema = 'public'
    ORDER BY 
      table_name, ordinal_position;
  `;
  
  const result = await pool.query(query);
  
  // Format columns by table
  const schema: Record<string, any[]> = {};
  for (const row of result.rows) {
    if (!schema[row.table_name]) {
      schema[row.table_name] = [];
    }
    schema[row.table_name].push({
      column: row.column_name,
      type: row.data_type,
      nullable: row.is_nullable === 'YES'
    });
  }
  return schema;
}

/**
 * Runs a read-only query safely on the database.
 */
export async function runReadOnlyQuery(sql: string) {
  const client = await pool.connect();
  try {
    // Set session to read-only transaction state for extra safety
    await client.query('BEGIN READ ONLY');
    const result = await client.query(sql);
    await client.query('COMMIT');
    return result.rows;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}
