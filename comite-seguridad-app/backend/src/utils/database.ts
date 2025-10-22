import sql from 'mssql';
import dotenv from 'dotenv';

dotenv.config();

const dbConfig = {
  server: process.env.DB_SERVER || 'localhost',
  database: process.env.DB_NAME || 'comite_seguridad',
  user: process.env.DB_USER || 'sa',
  password: process.env.DB_PASSWORD || 'YourPassword123',
  port: parseInt(process.env.DB_PORT || '1433'),
  options: {
    encrypt: process.env.NODE_ENV === 'production',
    trustServerCertificate: true,
    enableArithAbort: true
  },
  pool: {
    max: 10,
    min: 0,
    idleTimeoutMillis: 30000
  }
};

let pool: sql.ConnectionPool;

export const getDbConnection = async (): Promise<sql.ConnectionPool> => {
  if (!pool) {
    pool = new sql.ConnectionPool(dbConfig);
    await pool.connect();
  }
  return pool;
};

export const closeDbConnection = async (): Promise<void> => {
  if (pool) {
    await pool.close();
  }
};

export const executeQuery = async (query: string, params?: any[]): Promise<sql.IResult<any>> => {
  const connection = await getDbConnection();
  const request = connection.request();
  
  if (params) {
    params.forEach((param, index) => {
      request.input(`param${index}`, param);
    });
  }
  
  return request.query(query);
};

export const executeStoredProcedure = async (procedureName: string, inputs?: any): Promise<sql.IResult<any>> => {
  const connection = await getDbConnection();
  const request = connection.request();
  
  if (inputs) {
    Object.keys(inputs).forEach(key => {
      request.input(key, inputs[key]);
    });
  }
  
  return request.execute(procedureName);
};