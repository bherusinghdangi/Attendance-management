const apiOrigin=(import.meta.env.VITE_API_URL||'').trim().replace(/\/+$/,'');

export async function request(path,{token,method='GET',body}={}){
  const headers={};
  if(token) headers.Authorization='Bearer '+token;
  if(body!==undefined) headers['Content-Type']='application/json';
  const response=await fetch(apiOrigin+'/api'+path,{method,headers,body:body===undefined?undefined:JSON.stringify(body)});
  if(response.status===204) return undefined;
  const data=await response.json().catch(()=>null);
  if(!response.ok) throw Object.assign(new Error(data?.error || 'API unavailable. Check that the backend is running.'),{status:response.status});
  if(!data) throw new Error('The API returned no data.');
  return data;
}
