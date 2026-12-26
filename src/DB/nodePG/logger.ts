import { pool } from "./dbConnection.js";

export enum levelEnum {
  warning = 'warning',
  info = 'info',
  error = 'error',
}

interface IconsoleLogWithFormat{
  function_name:string,
  data:string,
  message:string|null,
  level:levelEnum|null,
  status:number|null
}

export class Logger {
  static async dbLog(user_id:string|null,level: levelEnum, message: string, data?: any,function_name?:string) {
    const dataString=data?JSON.stringify(data,null,2):""
    const thisfunction_name=function_name||''

    const query = `INSERT INTO logs(
      user_id,
      level,
      message,
      data,
      function_name
    ) VALUES ($1, $2, $3, $4, $5)`;

    try {
      await pool.query(query, [
        user_id,
        level, 
        message, 
        dataString,
        thisfunction_name
      ]);
    } catch (error) {
      console.error('Error inserting log:', error);
      throw error;
    }
  }

  static consoleLogWithFormat(args:IconsoleLogWithFormat
  ){
    const dataString=JSON.stringify(args.data,null,2)
    console.log({
      function_name:args.function_name,
      data:dataString,
      message:args.message&&"The server is busy",
      level:args.level&&levelEnum.warning,
      status:args.status&&500
    })
  }

  static mylog(level: levelEnum, user_id: string|null, message: string, data?: any,function_name?:string) {
  
    if (process.env.environment == 'development') {
      console.log("normal console log")
    }else{
      this.dbLog(user_id,level,message,data,function_name)
    }
  }

  static warning(user_id: string|null, message: string, data?: any,function_name?:string) {
    this.mylog(levelEnum.warning, user_id, message, data,function_name);
  }
  static info(user_id: string|null, message: string, data?: any,function_name?:string) {
    this.mylog(levelEnum.info, user_id, message, data,function_name);
  }
  static error(user_id: string|null, message: string, data?: any,function_name?:string) {
    this.mylog(levelEnum.error, user_id, message, data,function_name);
  }
}


// export async function deleteOldLogs() {
//   const query = /* sql */ `
//     DELETE FROM logs 
//     WHERE happened_at < NOW() - INTERVAL '2 months'
//   `;
  
//   try {
//     const result = await pool.query(query);
//     console.log(`Deleted ${result.rowCount} old log records`);
//     return result;
//   } catch (e) {
//     console.error('Error deleting old logs:', e);
//     throw new CustomError("Failed to delete logs",deleteOldLogs.name,e)
//   }
// }