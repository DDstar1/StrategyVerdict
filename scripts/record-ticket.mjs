import {readFileSync,writeFileSync} from "node:fs";
const path=new URL("../data/tickets.json",import.meta.url);
const input=JSON.parse(readFileSync(process.argv[2],"utf8"));
const validDate=s=>typeof s==="string"&&Number.isFinite(Date.parse(s));
if(!input.id||!["gerard","tasha","bob"].includes(input.expert)||!["pending","won","lost","void"].includes(input.status)||!input.evidence||!input.strategyVersion||!validDate(input.publishedAt))throw Error("Supply id, expert, status, publishedAt, evidence and strategyVersion.");
if(input.status!=="pending"&&(!validDate(input.settledAt)||Date.parse(input.settledAt)<Date.parse(input.publishedAt)))throw Error("Settlement must follow publication.");
const rows=JSON.parse(readFileSync(path,"utf8"));
const index=rows.findIndex(t=>t.id===input.id);
if(index>=0){
 const old=rows[index];
 if(old.status!=="pending")throw Error("Settled record already exists. Review corrections manually.");
 if(["expert","publishedAt","strategyVersion"].some(k=>old[k]!==input[k]))throw Error("Original ticket identity cannot change.");
 rows[index]=input;
}else rows.push(input);
writeFileSync(path,JSON.stringify(rows,null,2)+"\n");
