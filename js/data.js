const mk=(id,name,en,cat,e,desc,v)=>({id,name,en,cat,e,desc,v});
const drink=(id,name,e,desc,h,i)=>mk(id,name,'','drink',e,desc,[['Munti 12 oz · Hot',h[0]],['Medya 16 oz · Hot',h[1]],['Tandayag 20 oz · Hot',h[2]],['Munti 12 oz · Iced',i[0]],['Medya 16 oz · Iced',i[1]],['Tandayag 20 oz · Iced',i[2]]]);
const MENU=[
mk('ensay','Maraning Keso','Ensaymada','pastry','🥐','Soft, buttery bread topped with creamy butter, sugar, and grated cheese. Sweet, salty, fluffy, and delightfully cheesy.',[['per piece',45]]),
mk('ube','Ube Maharlika','Ube Bar','pastry','🟣','A chewy, rich ube-flavored bar with the earthy sweetness of purple yam in every bite. A colorful treat for true ube lovers.',[['per piece',20],['box of 6',115]]),
mk('spanish','Pan de España','Spanish Bread','pastry','🥖','Soft, fluffy bread rolled with a sweet buttery filling and finished with a light coating of breadcrumbs. A classic merienda favorite.',[['per piece',20]]),
mk('banana','Himaraya de Platano','Banana Bread','pastry','🍌','Moist, tender banana bread baked with ripe bananas for a naturally sweet, comforting flavor. Perfect for coffee pairing.',[['per 100 g',50],['500 g whole loaf',230]]),
mk('buko','Lunari','Buko Pie','pastry','🥧','A golden, buttery pie crust filled with creamy young coconut slices. Smooth, mildly sweet, and satisfying.',[['per 100 g',55],['500 g whole pie',250]]),
mk('hopia','Salimpok','Hopia','pastry','🥮','A flaky, golden pastry with a rich sweet filling tucked inside. A bite-sized classic that pairs perfectly with coffee.',[['per 50 g piece',25],['box of 4',100]]),
drink('barako','Kapeng Barako','☕','Bold Filipino coffee with a strong aroma and a rich, robust taste. Traditional pick-me-up.',[45,55,65],[50,60,70]),
drink('latte','Spanish Latte','🥛','Smooth espresso-based drink blended with fresh milk and sweetened condensed milk. Creamy and mellow.',[65,75,85],[70,80,90]),
drink('macchiato','Caramel Macchiato','🥤','Espresso layered with milk and vanilla flavor, finished with a rich drizzle of caramel.',[65,75,85],[70,80,90]),
drink('mocha','Mocha Kopi','☕','A satisfying blend of espresso coffee, milk, and chocolate for a smooth, cocoa-rich sip.',[60,70,80],[65,75,85]),
drink('tsokolate','Tsokolate','🍫','Comforting Filipino-style chocolate drink with deep native cocoa flavor and a velvety finish.',[45,55,65],[50,60,70]),
mk('flan','Leche Flan','Classic Dessert','dessert','🍮','Silky, rich custard made with egg yolks and milk, topped with a golden amber caramel syrup.',[['per tub',150],['small tub',80]]),
mk('halo','Halo-halo','Signature Dessert','dessert','🍧','A colorful mix of shaved ice, milk, sweetened beans, jellies, fruits, and classic Filipino toppings.',[['each',80]]),
mk('mango','Mango Sago','Chilled Dessert','dessert','🥭','Sweet ripe mangoes, chewy sago pearls, and a creamy milk-based mixture come together in one refreshing bowl.',[['each',70]]),
mk('turon','Turon','Crispy Merienda','dessert','🌯','Ripe banana wrapped in a crisp spring-roll wrapper and fried until golden with caramelized sugar.',[['each',30]]),
mk('taho','Taho','Silken Comfort','dessert','🥣','Soft silken tofu topped with warm sweet arnibal syrup and chewy sago pearls.',[['each',50]])];
const SETS=[
{id:'gutom',name:'Pantawid Gutom Set',price:89,items:['spanish','barako','turon'],desc:'A satisfying merienda trio: sweet, buttery Spanish bread, bold Filipino coffee, and golden, crispy turon.'},
{id:'ube',name:'’Di Ba Mahilig Ka sa Ube? Set',price:139,items:['ube','latte','mango'],desc:'An ube-forward treat paired with a creamy Spanish latte and refreshing mango sago. Sweet and creamy.'},
{id:'dulce',name:'Dulce Royale Set',price:169,items:['banana','macchiato','halo'],desc:'Moist banana bread meets a caramel-kissed coffee and a colorful bowl of halo-halo.'}];

/* Gram weights for every pastry and solid food, indexed in the same order as each item's
   price options (p.v). Weights printed in the original menu labels (banana bread, buko pie,
   hopia) are exact. The rest are typical serving weights marked ISKAFE_WEIGHT_EST: they show
   as "≈ 70 g" until you replace them with the real scale weights (edit the numbers below,
   then remove the id from ISKAFE_WEIGHT_EST once it is measured). */
window.ISKAFE_WEIGHT_G=Object.freeze({
 ensay:[70],ube:[60,360],spanish:[45],
 banana:[100,500],buko:[100,500],hopia:[50,200],
 flan:[200,100],halo:[350],mango:[250],turon:[65],taho:[240]
});
window.ISKAFE_WEIGHT_EST=Object.freeze(['ensay','ube','spanish','flan','halo','mango','turon','taho']);
window.iskafeFormatWeight=function(grams,id){
 const g=Math.max(0,Number(grams)||0),approx=id&&window.ISKAFE_WEIGHT_EST.includes(id)?'≈ ':'';
 if(g>=1000){const kg=g/1000;return `${approx}${Number(kg.toFixed(2))} kg`;}
 return `${approx}${Math.round(g)} g`;
};
const IMG={ensay:'ensay.png',spanish:'spanish.png',barako:'barako.png',latte:'latte.png',macchiato:'macchiato.png',mocha:'mocha.png',tsokolate:'tsokolate.png',flan:'flan.png',halo:'halo.png',mango:'mango.png',ube:'ube.png',banana:'banana.png',buko:'buko.png',hopia:'hopia.png',turon:'turon.png',taho:'taho.png'};
const art=(p,c='')=>IMG[p.id]?`<img class="art ${c}" src="img/${IMG[p.id]}" alt="">`:`<span class="emo ${c}">${p.e}</span>`;
