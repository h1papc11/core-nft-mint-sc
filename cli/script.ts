import * as anchor from "@coral-xyz/anchor";
import { BN, Program, web3 } from "@coral-xyz/anchor";
import fs from "fs";

import { Keypair, Connection, PublicKey } from "@solana/web3.js";

import NodeWallet from "@coral-xyz/anchor/dist/cjs/nodewallet";

import { Corenft } from "../target/types/corenft";
import { generateSigner, createSignerFromKeypair, signerIdentity, publicKey, Umi, generateRandomString } from '@metaplex-foundation/umi'
import { createUmi } from '@metaplex-foundation/umi-bundle-defaults'
import { create, createCollection, fetchCollection } from '@metaplex-foundation/mpl-core'
import { base58 } from '@metaplex-foundation/umi/serializers';
import { execTx } from "../lib/util";
import { generateKey, generateKeyPair } from "crypto";

let solConnection: Connection = null;
let program: Program<Corenft> = null;
let walletKeypair: Keypair = null;
let payer: NodeWallet = null;
let umi: Umi = null;
let umiKeypair: any = null;

/**
 * Set cluster, provider, program
 * If rpc != null use rpc, otherwise use cluster param
 * @param cluster - cluster ex. mainnet-beta, devnet ...
 * @param keypair - wallet keypair
 * @param rpc - rpc
 */
export const setClusterConfig = async (
  cluster: web3.Cluster,
  keypair: string,
  rpc?: string
) => {
  if (!rpc) {
    solConnection = new web3.Connection(web3.clusterApiUrl(cluster));
  } else {
    solConnection = new web3.Connection(rpc);
  }

  walletKeypair = Keypair.fromSecretKey(
    Uint8Array.from(JSON.parse(fs.readFileSync(keypair, "utf-8"))),
    { skipValidation: true }
  );
  payer = new NodeWallet(walletKeypair);

  console.log("Wallet Address: ", payer.publicKey.toBase58());

  umi = createUmi(rpc, "finalized");

  umiKeypair = umi.eddsa.createKeypairFromSecretKey(walletKeypair.secretKey);

  anchor.setProvider(
    new anchor.AnchorProvider(solConnection, payer, {
      skipPreflight: true,
      commitment: "confirmed",
    })
  );

  // Generate the program client from IDL.
  program = anchor.workspace.Corenft as Program<Corenft>;

  console.log("ProgramId: ", program.programId.toBase58());
};

export const AddAsset = async (RPC: string, collectionAddr: string) => {
  const umi = createUmi("https://devnet.helius-rpc.com/?api-key=7387c4ee-fe6a-43a6-96ea-05e6534aa500", "finalized");

  const adminSigner = createSignerFromKeypair(umi, umiKeypair);
  umi.use(signerIdentity(adminSigner));

  const asset = generateSigner(umi);
  console.log("This is your asset address", asset.publicKey.toString());

  const assetKp = Keypair.fromSecretKey(asset.secretKey);

  // Pass and Fetch the Collection
  const collection = await fetchCollection(umi, publicKey(collectionAddr))
  console.log(collection);
  if (!collection) {
    console.log("no matched collection.");
    return;
  }

  // Generate the Asset
  const tx = await program.methods
    .createAsset()
    .accounts(
      asset
    ).transaction();

  tx.feePayer = payer.publicKey;    // user's pubkey
  tx.recentBlockhash = (await solConnection.getLatestBlockhash()).blockhash;

  tx.sign(assetKp);
  await execTx(tx, solConnection, payer);
  // const tx = await create(umi, {
  //   asset,
  //   collection,
  //   name: "My Asset",
  //   uri: "https://example.com",
  // }).sendAndConfirm(umi);

  // Deserialize the Signature from the Transaction
  // console.log("Asset Created: https://solana.fm/tx/" + base58.deserialize(tx.signature)[0] + "?cluster=devnet-alpha");
}

export const CreateCollection = async () => {
  console.log("------- create collection -------");

  const adminSigner = createSignerFromKeypair(umi, umiKeypair);
  umi.use(signerIdentity(adminSigner));

  const collection = generateSigner(umi);

  console.log("This is your collection address", collection.publicKey.toString());

  const collectionKp = Keypair.fromSecretKey(collection.secretKey);

  const tx = await program.methods
    .createCollection()
    .accounts({
      collection: collection.publicKey,
      payer: payer.publicKey,
      signer: payer.publicKey
    })
    .transaction();

  tx.feePayer = payer.publicKey;    // user's pubkey
  tx.recentBlockhash = (await solConnection.getLatestBlockhash()).blockhash;

  tx.sign(collectionKp);
  await execTx(tx, solConnection, payer);
}