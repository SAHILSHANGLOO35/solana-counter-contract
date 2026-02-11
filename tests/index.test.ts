import * as borsh from "borsh";

import {
  Connection,
  Keypair,
  LAMPORTS_PER_SOL,
  PublicKey,
  SystemProgram,
  Transaction,
} from "@solana/web3.js";
import { expect, test } from "bun:test";
import { COUNTER_SIZE, schema } from "./types";

let adminAccount = Keypair.generate();
let dataAccount = Keypair.generate();

const connection = new Connection("http://127.0.0.1:8899");
const PROGRAM_ID = new PublicKey(
  "2jyjd7AfDTskntGMrLAYvXGxSSgWF8coh9fZ2zLjChNq",
);

test("Account is initialized", async () => {
  const txn = await connection.requestAirdrop(
    adminAccount.publicKey,
    10 * LAMPORTS_PER_SOL,
  );
  await connection.confirmTransaction(txn);

  // Airdrop done here
  const lamports =
    await connection.getMinimumBalanceForRentExemption(COUNTER_SIZE);

  // Creating new Data Account on Blockchain
  const ix = SystemProgram.createAccount({
    fromPubkey: adminAccount.publicKey,
    lamports,
    space: COUNTER_SIZE,
    programId: PROGRAM_ID,
    newAccountPubkey: dataAccount.publicKey,
  });

  const createAccountTxn = new Transaction();
  createAccountTxn.add(ix);
  const signature = await connection.sendTransaction(createAccountTxn, [
    adminAccount,
    dataAccount,
  ]);
  await connection.confirmTransaction(signature);
  console.log(dataAccount.publicKey.toBase58());

  const dataAccountInfo = await connection.getAccountInfo(
    dataAccount.publicKey,
  );

  if (!dataAccountInfo) {
    throw new Error("Account not found");
  }

  const counter = borsh.deserialize(schema, dataAccountInfo?.data) as {
    count: number;
  };

  console.log(counter.count);
  expect(counter.count).toBe(0);
});
