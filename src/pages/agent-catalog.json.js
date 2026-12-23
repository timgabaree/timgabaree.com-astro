import roles from '../data/engagements.json' with {type:'json'};
const origin='https://timgabaree.com';
export function GET(){
  const items=roles.map(r=>({
    id:r.slug, name:r.title, category:r.group, summary:r.summary, question:r.question,
    url:origin+'/executive-engagements/'+r.slug, contact:origin+'/contact?topic=engagement-'+r.slug+'#contact-inquiry',
    milestones:r.milestones, leadership:r.leadership, development:r.people, experience:r.evidence
  }));
  return Response.json({version:1,name:'Tim Gabaree',origin,items,priority:'Permanent CIO, COO and CTO roles'});
}
