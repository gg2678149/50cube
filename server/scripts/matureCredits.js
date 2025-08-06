import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Wallet from '../models/Wallet.js';

dotenv.config();

export default async function matureCredits() {
  try {
    console.log('Starting credit maturation process...');
    
    if (!mongoose.connection.readyState) {
      await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/50cube');
    }

    const now = new Date();
    
    // Find all wallets with pending transactions that should mature
    const walletsToUpdate = await Wallet.find({
      'transactions': {
        $elemMatch: {
          status: 'pending',
          maturesAt: { $lte: now }
        }
      }
    });

    console.log(`Found ${walletsToUpdate.length} wallets with maturing credits`);

    let totalMatured = 0;
    let totalAmount = 0;

    for (const wallet of walletsToUpdate) {
      let maturedAmount = 0;
      
      // Update transactions that should mature
      wallet.transactions.forEach(transaction => {
        if (transaction.status === 'pending' && transaction.maturesAt <= now) {
          transaction.status = 'matured';
          transaction.maturedAt = now;
          maturedAmount += transaction.amount;
          totalMatured++;
        }
      });

      if (maturedAmount > 0) {
        // Update wallet balances
        wallet.balance.pending -= maturedAmount;
        wallet.balance.matured += maturedAmount;
        wallet.balance.available += maturedAmount;
        
        totalAmount += maturedAmount;
        
        await wallet.save();
        console.log(`Matured ${maturedAmount} credits for wallet ${wallet.userId}`);
      }
    }

    console.log(`Credit maturation completed:`);
    console.log(`- Transactions matured: ${totalMatured}`);
    console.log(`- Total amount matured: ${totalAmount}`);
    console.log(`- Wallets updated: ${walletsToUpdate.length}`);

    return {
      transactionsMatured: totalMatured,
      totalAmount,
      walletsUpdated: walletsToUpdate.length
    };

  } catch (error) {
    console.error('Credit maturation error:', error);
    throw error;
  }
}

// Allow running this script directly
if (import.meta.url === `file://${process.argv[1]}`) {
  matureCredits()
    .then(() => {
      console.log('Credit maturation completed successfully');
      process.exit(0);
    })
    .catch(error => {
      console.error('Credit maturation failed:', error);
      process.exit(1);
    });
}