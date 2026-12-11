const KEY='gs-artesanato-produtos';
const form=document.getElementById('product-form');
const list=document.getElementById('products');
const empty=document.getElementById('empty');
const msg=document.getElementById('message');
let products=load();

function load() {
    try {
        const data = JSON.parse(localStorage.getItem(KEY));

        if (!Array.isArray(data)) return [];

        return data.map(p => {
            const valor = p.price ?? p.preco ?? p.valor ?? 0;

            let price = Number(valor);

            if (typeof valor === 'string') {
                price = Number(
                    valor.replace(/[^\d,.-]/g, '')
                         .replace(',', '.')
                );
            }

            return {
                id: p.id || String(Date.now() + Math.random()),
                name: p.name || p.nome || p.produto || '',
                category: p.category || p.categoria || '',
                price: Number.isFinite(price) ? price : 0,
                description: p.description || p.descricao || '',
                image: p.image || p.imagem || '',
                createdAt: p.createdAt || Date.now()
            };
        });

    } catch (e) {
        console.warn('Falha ao ler produtos:', e);
        return [];
    }
}
function save(){try{localStorage.setItem(KEY,JSON.stringify(products));return true}catch(e){message('Não foi possível salvar. O armazenamento pode estar cheio.',true);return false}}
function message(text,error=false){msg.textContent=text;msg.style.color=error?'#a63d48':'#7d4058'}
function safe(text=''){return String(text).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[c]))}
function currency(v){return Number(v).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})}
function render(){
 let shown=products.filter(p=>(p.name+' '+(p.description||'')).toLocaleLowerCase('pt-BR').includes(document.getElementById('search').value.trim().toLocaleLowerCase('pt-BR'))&&(!document.getElementById('filter').value||p.category===document.getElementById('filter').value));
 const sort=document.getElementById('sort').value;
 if(sort==='menor')shown.sort((a,b)=>a.price-b.price);else if(sort==='maior')shown.sort((a,b)=>b.price-a.price);else if(sort==='nome')shown.sort((a,b)=>a.name.localeCompare(b.name,'pt-BR'));else shown.sort((a,b)=>b.createdAt-a.createdAt);
 document.getElementById('count').textContent=`${products.length} ${products.length===1?'produto':'produtos'}`;
 list.innerHTML='';
 shown.forEach(p=>{
  const card=document.createElement('article');card.className='card';
  card.innerHTML=`<div class="photo">${p.image?`<img src="${safe(p.image)}" alt="${safe(p.name)}" onerror="this.remove()">`:'<span class="flower">✿</span>'}</div><div class="info"><span class="category">${safe(p.category)}</span><h3>${safe(p.name)}</h3><p class="desc">${safe(p.description||'Peça artesanal feita com carinho.')}</p><div class="bottom"><span class="price">${currency(p.price)}</span><div class="card-actions"><button data-action="edit" data-id="${safe(p.id)}">Editar</button><button data-action="delete" data-id="${safe(p.id)}">Excluir</button></div></div></div>`;
  list.appendChild(card);
 });
 empty.hidden=shown.length>0;
 empty.querySelector('h3').textContent=products.length&&shown.length===0?'Nenhum resultado encontrado':'Nenhum produto cadastrado';
 empty.querySelector('p').textContent=products.length&&shown.length===0?'Tente alterar a busca ou o filtro.':'Cadastre a primeira peça na área de gerenciamento.';
 empty.querySelector('a').hidden=products.length>0;
}
function reset(){form.reset();document.getElementById('product-id').value='';document.getElementById('form-title').textContent='Adicionar produto';document.getElementById('save').textContent='Salvar produto';document.getElementById('cancel').hidden=true}
form.addEventListener('submit',e=>{
 e.preventDefault();
 const id=document.getElementById('product-id').value,name=document.getElementById('name').value.trim(),category=document.getElementById('category').value,price=Number(document.getElementById('price').value),description=document.getElementById('description').value.trim(),image=document.getElementById('image').value.trim();
 if(!name||!category||!Number.isFinite(price)||price<0){message('Preencha nome, categoria e preço válido.',true);return}
 if(image&&!/^https?:\/\//i.test(image)){message('O link da imagem deve começar com http:// ou https://.',true);return}
 if(id){const i=products.findIndex(p=>p.id===id);if(i>=0)products[i]={...products[i],name,category,price,description,image}}
 else products.push({id:crypto.randomUUID?crypto.randomUUID():String(Date.now()),name,category,price,description,image,createdAt:Date.now()});
 if(save()){render();reset();message(id?'Produto atualizado!':'Produto cadastrado com sucesso!')}
});
list.addEventListener('click',e=>{
 const b=e.target.closest('button[data-action]');if(!b)return;
 const p=products.find(x=>x.id===b.dataset.id);if(!p)return;
 if(b.dataset.action==='edit'){
  document.getElementById('product-id').value=p.id;document.getElementById('name').value=p.name;document.getElementById('category').value=p.category;document.getElementById('price').value=p.price;document.getElementById('description').value=p.description||'';document.getElementById('image').value=p.image||'';
  document.getElementById('form-title').textContent='Editar produto';document.getElementById('save').textContent='Salvar alterações';document.getElementById('cancel').hidden=false;message('Altere os campos e salve.');document.getElementById('gerenciar').scrollIntoView({behavior:'smooth'});
 }else if(confirm(`Deseja excluir "${p.name}"?`)){products=products.filter(x=>x.id!==p.id);if(save()){render();message('Produto excluído.')}}
});
document.getElementById('cancel').addEventListener('click',()=>{reset();message('Edição cancelada.')});
['search','filter','sort'].forEach(id=>document.getElementById(id).addEventListener(id==='search'?'input':'change',render));
render();