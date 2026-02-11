import * as borsh from "borsh";

export class CounterAccount {
  count: number;

  constructor({ count }: { count: number }) {
    this.count = count;
  }
}

// Basically counter contract Rust Schema but in JS/TS now
export const schema: borsh.Schema = {
  struct: {
    count: "u32",
  },
};

// Telling the blockchain how much size the data is taking, for example -> 4 bytes here
export const COUNTER_SIZE = borsh.serialize(
  schema,
  new CounterAccount({ count: 0 }),
).length;
