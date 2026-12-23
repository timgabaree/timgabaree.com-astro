// Shared by the browser and Worker. No network, form, mail or storage access.
export function toolsFor(catalog) {
  const {items}=catalog;
  const result=[];
  const add=(name,description,properties,run,required=Object.keys(properties))=>{
    const inputSchema={type:'object',properties,required,additionalProperties:false};
    result.push({name,description,inputSchema,execute(args={}){
      if(!args || typeof args!=='object'||Array.isArray(args)||
          required.some(key=>!Object.hasOwn(args,key))||
          Object.keys(args).some(key=>!Object.hasOwn(properties,key))) throw Error('Check required fields and remove unknown fields.');
      for(const [key,value] of Object.entries(args)){
        const rule=properties[key];
        if(rule.type==='string' ? typeof value!=='string'||!value.trim()||value.length>rule.maxLength||
          (rule.enum&&!rule.enum.includes(value)) : !Number.isSafeInteger(value)||value<0||value>rule.maximum)
          throw Error('Check the value of '+key+'.');
      }
      return run(args);
    }});
  };
  const id={type:'string',enum:items.map(s=>s.id),maxLength:120,description:'Published catalog identifier'};
  const query={type:'string',minLength:1,maxLength:500,description:'Brief public keywords. Omit names of clients and confidential details.'};
  const compact=({id,name,category,summary,url})=>({id,name,category,summary,url});
  const find=value=>items.find(s=>s.id===value);
  const rank=(rows,term,fields)=>{
    const words=[...new Set(term.toLowerCase().match(/[a-z0-9]{2,}/g)||[])].filter(w=>!['the','and','for','with','our','can','are','need','help','want','that','from','this','what','would','how','who','some'].includes(w));
    return rows.map(item=>{
      const [title,detail]=fields(item).map(x=>x.toLowerCase());
      return {item,score:words.reduce((n,w)=>n+(title.includes(w)?3:detail.includes(w)?1:0),0)};
    }).filter(x=>x.score).sort((a,b)=>b.score-a.score).slice(0,4).map(x=>x.item);
  };
  add('list_engagements','List the public offerings and links for '+catalog.name+'.',{},()=>({items:items.map(compact),priority:catalog.priority}));
  add('get_engagement_details','Read the selected entry, including its public source and contact link.',{id},({id})=>find(id));
  add('match_engagements','Find possible matches from the published catalog. An empty result means the visitor should browse the directory.',{query},({query})=>{
    const matches=rank(items,query,entry=>[entry.id+' '+entry.name,entry.category+' '+entry.summary]);
    return {matches:matches.map(compact)};
  });
  add('prepare_inquiry','Return an editable opening note and a contact link. Never sends, saves or books anything.',{id},({id})=>{
    const item=find(id);
    return {draft:'Hi Tim,\n\nI’d like to discuss '+item.name+'. '+'Could we discuss the mandate and priorities for the first 90 days?',question:item.question,url:item.url,contact:item.contact,requiresHumanReview:true};
  });
  add('compare_roles','Compare two different leadership mandates using examples of the first 90 days. These are plans, not promises.',{first:id,second:id},({first,second})=>{
    if(first===second) throw Error('Choose two different roles.');
    return {roles:[first,second].map(value=>{
      const entry=find(value);
      return {...compact(entry),first90Days:entry.milestones.slice(0,3),question:entry.question};
    })};
  });

  return result;
}
