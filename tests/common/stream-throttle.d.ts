declare module "stream-throttle" {
  import { Transform } from "stream";

  export interface ThrottleOptions {
    rate: number;
    chunksize?: number;
  }

  export class Throttle extends Transform {
    constructor(options: ThrottleOptions);
  }
}
