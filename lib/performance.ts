import records from "../data/tickets.json";
export type TicketRecord = {id:string;expert:string;publishedAt:string;settledAt?:string;status:"pending"|"won"|"lost"|"void";evidence:string;strategyVersion:string};
export function performance(expert:string){
 const tickets=(records as TicketRecord[]).filter(t=>t.expert===expert);
 const count=(status:TicketRecord["status"])=>tickets.filter(t=>t.status===status).length;
 const wins=count("won"),losses=count("lost");
 return {wins,losses,pending:count("pending"),voids:count("void"),rate:wins+losses?Math.round(wins/(wins+losses)*100):null};
}
