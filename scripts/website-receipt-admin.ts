// Operator-only command. No web endpoint, provider requests, automatic restore or release.
// Run on the approved mounted volume, with the key in private environment configuration.
import {createPersistentInquiryReceiptGuard,inspectPersistentInquiryStore,listPersistentInquiryHolds,backupPersistentInquiryStore} from "../server/_core/persistentInquiryReceipt.ts";
async function main(){
  const [cmd,arg,...extra]=process.argv.slice(2);
  const path=process.env.WEBSITE_RECEIPT_DB_PATH||"",key=process.env.WEBSITE_RECEIPT_HMAC_KEY||"";
  if(extra.length)throw new Error("Invalid command");
  if(cmd==="initialize-empty-store" && !arg && process.env.WEBSITE_RECEIPT_INIT_APPROVED==="true"){
    const store=createPersistentInquiryReceiptGuard({path,key,initialize:true});store.close();
    console.log(JSON.stringify(inspectPersistentInquiryStore(path,key)));
  }else if(cmd==="inspect" && !arg)console.log(JSON.stringify(inspectPersistentInquiryStore(path,key)));
  else if(cmd==="list-holds" && !arg)console.log(JSON.stringify(listPersistentInquiryHolds(path,key)));
  else if(cmd==="backup" && arg)console.log(JSON.stringify(await backupPersistentInquiryStore(path,key,arg)));
  else throw new Error("Invalid or unapproved command");
}
main().catch(()=>{console.error("Receipt administration failed or was not approved; no automatic repair or retry.");process.exitCode=1;});
