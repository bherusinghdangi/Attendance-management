export default function Pagination({page,total,limit,change}){
  return <div className="actions"><button type="button" className="secondary" disabled={page<=1} onClick={()=>change(page-1)}>Previous</button>
    <span>Page {page} · {total} total</span>
    <button type="button" className="secondary" disabled={page*limit>=total} onClick={()=>change(page+1)}>Next</button></div>;
}
