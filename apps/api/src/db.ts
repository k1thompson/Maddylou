import pg from 'pg';

export const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 5 });
export type Db = Pick<pg.Pool, 'query' | 'connect'>;
