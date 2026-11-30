const kitchenNumber = '233547679037';
const menu = [
 {image:'koko.jpg',group:'Breakfast',name:'Hausa koko & koose',detail:'Millet porridge with two bean fritters.',price:18},
 {image:'chibom.jpg',group:'Breakfast',name:'Chibom (egg sandwich)',detail:'Pepper and onion omelette tucked into a toasted bread roll.',price:22},
 {image:'tom-brown.jpg',group:'Breakfast',name:'Tom brown',detail:'Roasted maize porridge with milk.',price:20},
 {image:'waakye.jpg',group:'Breakfast',name:'Waakye & egg',detail:'Rice and beans with boiled egg, gari and shito.',price:28},
 {image:'pineapple-ginger.jpg',group:'Drinks',name:'Pineapple ginger juice',detail:'One chilled bottle, 300 ml.',price:10},
 {image:'sobolo.jpg',group:'Drinks',name:'Sobolo',detail:'Chilled hibiscus drink with ginger and cloves.',price:8}
];
const get = id => document.getElementById(id);
const price = value => 'GH₵ '+value.toLocaleString('en-GH',{maximumFractionDigits:2});
const quantities = menu.map(()=>0);
const live = /^[1-9][0-9]{6,14}$/.test(kitchenNumber);

function element(tag,text,style=''){
  const node = document.createElement(tag);
  node.textContent = text;
  node.className = style;
  return node;
}
let basketVisible = false;
function updateJump(){
  const count = quantities.reduce((a,b)=>a+b,0);
  get('bag-count').textContent = count;
  get('jump').hidden = !count || basketVisible;
  get('jump').textContent = 'View order · '+count+' · '+get('total').textContent;
}
function renderCart(){
  const hasItems = quantities.some(Boolean);
  get('empty').hidden = hasItems;
  get('details').hidden = !hasItems;
  get('result').hidden = true;
  get('lines').replaceChildren();
  let total = 0;
  menu.forEach((item,i)=>{
    if (!quantities[i]) return;
    const cost = quantities[i]*item.price;
    const line = element('li','');
    line.append(element('span',quantities[i]+' × '+item.name),element('span',price(cost)));
    get('lines').append(line);
    total += cost;
  });
  get('total').textContent = price(total);
  updateJump();
}
if ('IntersectionObserver' in window) new IntersectionObserver(([entry])=>{
  basketVisible = entry.isIntersecting;
  updateJump();
}).observe(get('basket'));
const updateItem = menu.map((item,i)=>{
  if (menu[i-1]?.group !== item.group) {
    const heading = element('h2', item.group, 'group');
    heading.id = item.group.toLowerCase();
    get('menu-items').append(heading);
  }
  const row = element('article','','item'), info = element('div',''), step = element('div','','step');
  info.append(element('h3',item.name),element('p',item.detail),element('strong',price(item.price)));
  const add = element('button','Add +'), minus = element('button','−'), qty = element('span','0');
  minus.hidden = qty.hidden = true;
  add.setAttribute('aria-label','Add '+item.name);
  minus.setAttribute('aria-label','Remove one '+item.name);
  qty.setAttribute('aria-live','polite');
  function change(delta){
    quantities[i] += delta;
    qty.textContent = quantities[i];
    add.textContent = quantities[i] ? '+' : 'Add +';
    minus.hidden = qty.hidden = !quantities[i];
    if (!quantities[i]) add.focus();
    renderCart();
  }
  add.onclick = ()=>change(1);
  minus.onclick = ()=>change(-1);
  step.append(minus,qty,add);
  const tile = element('div', '', 'food-tile');
  const photo = element('img', '');
  photo.src = item.image;
  photo.alt = '';
  photo.width = 256;
  photo.height = 256;
  photo.loading = 'lazy';
  photo.decoding = 'async';
  tile.append(photo);
  row.append(tile,info,step);
  get('menu-items').append(row);
  return change;
});
const pairing = ['Chibom (egg sandwich)', 'Pineapple ginger juice'].map(name => menu.findIndex(item => item.name === name));
if (pairing.every(index => index >= 0)) {
  get('pair-description').textContent = pairing.map(index => menu[index].name).join(' + ');
  const label = 'Add both · '+price(pairing.reduce((sum,index) => sum + menu[index].price, 0));
  const button = get('add-pair');
  button.textContent = label;
  let resetLabel;
  button.onclick = () => {
    pairing.forEach(index => updateItem[index](1));
    button.textContent = 'Pair added ✓';
    clearTimeout(resetLabel);
    resetLabel = setTimeout(() => {button.textContent = label;}, 1400);
  };
} else {
  get('add-pair').closest('.pairing').hidden = true;
}
get('checkout').oninput = ()=>{get('result').hidden = true;};
get('checkout').onsubmit = event=>{
  event.preventDefault();
  for (const id of ['customer','location']){
    const field = get(id);
    field.value = field.value.trim();
    if (!field.reportValidity()) return;
  }
  if (!quantities.some(Boolean)) return;
  const items = menu.flatMap((item,i)=>quantities[i] ? [quantities[i]+' × '+item.name+' — '+price(quantities[i]*item.price)] : []);
  const message = ['Breakfast request from '+get('customer').value,...items,'Food subtotal: '+get('total').textContent,'Deliver to: '+get('location').value,'Please confirm availability, delivery fee and arrival time.'].join('\n');
  get('message').textContent = message;
  get('send').hidden = !live;
  if (live) get('send').href = 'https://wa.me/'+kitchenNumber+'?text='+encodeURIComponent(message);
  get('demo').hidden = live;
  get('result').hidden = false;
  get('result').scrollIntoView({block:'nearest'});
};
