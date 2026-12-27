
export interface ILoginUser{
  email:string,   //unique
  password:string, //not null
}

export interface IUser extends ILoginUser{
  name:string,     //not null
}

export interface DBUser extends IUser{
  //db specific
  user_id: string  //primary key
  active:boolean, //default 1 not null
  created_at:Date, //timestamp not null
  updated_at:Date, //timestamp
  expiration_date:Date|null 
  role:string  //not null
  OTP:string|null
  buffer:string|null
}

export interface INewDowntime {
  downtime_id?: string;
  machine_id: string;
  cause_id: number;
  started_at: Date;
  details: string | null;
  finished_at: Date | null;
}

export interface IDowntimeDB {
  downtime_id: string;
  machine_id: string;
  machine_name: string;
  cause_id: number;
  cause_description: string;
  started_at: Date;
  details: string | null;
  finished_at: Date | null;
}
