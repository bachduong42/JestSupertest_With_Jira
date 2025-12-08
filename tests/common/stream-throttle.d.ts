// Type declaration for the "stream-throttle" module
// This module provides a Transform stream that limits the data flow rate
// Useful for simulating network throttling or controlling upload/download speed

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
