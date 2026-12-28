/** Bounded process-wide ingress admission for POST tRPC requests before body parsing.
 * Does not trust client IP or forwarding headers. Not a distributed WAF.
 * Counts batch procedures, not just HTTP requests. Release is idempotent.
 */
export function createWebsitePostAdmission({
  maxPerMinute=240,maxConcurrent=32,maxBatch=8,now=()=>performance.now(),
}: {maxPerMinute?:number;maxConcurrent?:number;maxBatch?:number;now?:()=>number}={}) {
  if(![maxPerMinute,maxConcurrent,maxBatch].every(n=>Number.isSafeInteger(n)&&n>0))throw new Error("Invalid admission limits");
  let active=0,used=0;
  const events:{time:number;cost:number}[]=[];
  return (path:string):(()=>void)|undefined=>{
    let decoded:string;
    try {decoded=decodeURIComponent(path);} catch{return undefined;}
    const procedures=decoded.replace(/^\//,"").split(",");
    if(procedures.some(p=>!p||!/^[a-zA-Z0-9_.]+$/.test(p)) || procedures.length>maxBatch) return undefined;
    const t=now();
    while(events.length && t-events[0].time>=60000)used-=events.shift()!.cost;
    const cost=procedures.length;
    if(active+cost>maxConcurrent || used+cost>maxPerMinute)return undefined;
    events.push({time:t,cost});used+=cost;active+=cost;
    let released=false;
    return ()=>{if(!released){released=true;active-=cost;}};
  };
}
