use std::os::unix::process;

use anchor_lang::prelude::*;
use mpl_core::{
    accounts::BaseCollectionV1, instructions::CreateV2CpiBuilder, ID as MPL_CORE_PROGRAM_ID,
};

#[derive(Accounts)]
pub struct CreateAsset<'info> {
    pub signer: Signer<'info>,
    #[account(mut)]
    pub payer: Signer<'info>,
    #[account(
        mut,
        constraint = collection.update_authority == signer.key(),
    )]
    pub collection: Account<'info, BaseCollectionV1>,
    #[account(mut)]
    pub asset: Signer<'info>,
    #[account(address = MPL_CORE_PROGRAM_ID)]
    /// CHECK: This doesn't need to be checked, because there is the address constraint
    pub mpl_core_program: UncheckedAccount<'info>,
    pub system_program: Program<'info, System>,
}

impl CreateAsset<'_> {
  pub fn create_asset(ctx: Context<CreateAsset>) -> Result<()> {
        CreateV2CpiBuilder::new(&ctx.accounts.mpl_core_program.to_account_info())
            .asset(&ctx.accounts.asset.to_account_info())
            .collection(Some(&ctx.accounts.collection.to_account_info()))
            .payer(&ctx.accounts.payer.to_account_info())
            .system_program(&ctx.accounts.system_program.to_account_info())
            .name("My CoreNFT Asset".to_string())
            .uri("https://example.com".to_string())
            .invoke()?;

        Ok(())
    }
}
