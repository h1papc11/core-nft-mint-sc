import { program } from "commander";
import { PublicKey } from "@solana/web3.js";
import {
  AddAsset,
  CreateCollection,
  setClusterConfig
} from "./script";

program.version("0.0.1");

programCommand("create-asset")
  .option("-c, --collection <string>", "collection address")
  .action(async (directory, cmd) => {
    const { env, keypair, rpc, collection } = cmd.opts();

    console.log("Solana Cluster:", env);
    console.log("Keypair Path:", keypair);
    console.log("RPC URL:", rpc);
    console.log("Collection: ", collection);

    await setClusterConfig(env, keypair, rpc);

    if (collection === undefined) {
      console.log("Error collection address");
      return;
    }

    await AddAsset(rpc, collection);
  })

programCommand("create-collection")
  .action(async (directory, cmd) => {
    const { env, keypair, rpc } = cmd.opts();

    console.log("Solana Cluster:", env);
    console.log("Keypair Path:", keypair);
    console.log("RPC URL:", rpc);

    await setClusterConfig(env, keypair, rpc);

    await CreateCollection();
  })

function programCommand(name: string) {
  return program
    .command(name)
    .option(
      //  mainnet-beta, testnet, devnet
      "-e, --env <string>",
      "Solana cluster env name",
      "devnet"
    )
    .option(
      "-r, --rpc <string>",
      "Solana cluster RPC name",
      "https://devnet.helius-rpc.com/?api-key=7387c4ee-fe6a-43a6-96ea-05e6534aa500 "
    )
    .option(
      "-k, --keypair <string>",
      "Solana wallet Keypair Path",
      "../key/uu.json"
    );
}

program.parse(process.argv);

/*
  yarn script create-collection
  yarn script create-asset 35LQ3XY7EBCdq4Aucu9SDeTdcZP4ES4b5GNxniHQ8fnu
*/