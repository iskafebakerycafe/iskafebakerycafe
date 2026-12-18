/* =========================================================================
   ISKAFE · FAQ CONTENT
   Edit THIS file to add, change or remove questions. js/faq.js does the rest
   (rendering, search, category filters, accordion).

   • FAQ_GROUPS  – the categories, in display order. A group with a `chip`
                   label also gets a filter button; `chip:null` groups only
                   show under "All" (and in search results).
   • FAQ_ITEMS   – the PUBLISHED questions. `a` is HTML. `link` is optional:
                   [label, href] adds a small button under the answer.
   • FAQ_PENDING – questions we want to answer one day. They have NO answers
                   on purpose and are never rendered. Publish one only after
                   the business confirms the answer: move it into FAQ_ITEMS
                   and give it an `a`.
   Needs js/data.js (SETS) to be loaded first.
   ========================================================================= */

const FAQ_GROUPS = [
  { id: 'pastries', label: 'Pastries & Desserts', chip: 'Pastries', icon: 'ensay.png' },
  { id: 'drinks',   label: 'Coffee & Drinks',     chip: 'Drinks',   icon: 'barako.png' },
  { id: 'iscombo',  label: 'Iscombo',             chip: 'Iscombo',  icon: 'star.png' },
  { id: 'ordering', label: 'Ordering',            chip: 'Ordering', icon: 'panbasket.png' },
  { id: 'about',    label: 'About Iskafe',        chip: null,       icon: 'flowerW.png' }
];

/* Iscombo set names + prices come straight from data.js so this answer can never drift from the order page. */
const faqSetList = () =>
  '<ul class="fq-ul">' +
  SETS.map(s => `<li><b>${s.name.replace(/ Set$/, '')}</b> <span class="fq-dash">—</span> <span class="fq-price">${peso(s.price)}</span></li>`).join('') +
  '</ul>';

const FAQ_ITEMS = [
  /* ---------- A · Pastries & Desserts ---------- */
  { cat: 'pastries',
    q: 'What pastries do you offer?',
    a: '<p>We offer Maraning Keso (Ensaymada), Pan de España (Spanish Bread), Ube Maharlika (Ube Bar), Himaraya de Platano (Banana Bread), Lunari (Buko Pie), and Salimpok (Hopia).</p>',
    link: ['See the pastries', 'menu.html'] },
  { cat: 'pastries',
    q: 'Can I buy pastries individually?',
    a: '<p>Yes! Most of our pastries are available individually. Some also come in larger portions or bundles.</p>' },
  { cat: 'pastries',
    q: 'What is Ube Maharlika?',
    a: '<p>It\'s our chewy, rich ube-flavored bar made for lovers of the earthy sweetness of purple yam.</p>' },
  { cat: 'pastries',
    q: 'Are your pastries good with coffee?',
    a: '<p>Absolutely! Our banana bread, Spanish bread, and ensaymada make lovely companions to our coffee selections.</p>' },

  /* ---------- B · Coffee & Drinks ---------- */
  { cat: 'drinks',
    q: 'What drinks do you serve?',
    a: '<p>Kapeng Barako, Spanish Latte, Caramel Macchiato, Mocha Kopi, and Tsokolate.</p>',
    link: ['See the drinks', 'menu.html#2'] },
  { cat: 'drinks',
    q: 'Are your drinks available hot and iced?',
    a: '<p>Yes! Our drinks have both hot and iced options.</p>' },
  { cat: 'drinks',
    q: 'What drink sizes are available?',
    a: '<p>We offer three sizes:</p><ul class="fq-ul"><li><b>Munti</b> <span class="fq-dash">—</span> 12 oz</li><li><b>Medya</b> <span class="fq-dash">—</span> 16 oz</li><li><b>Tandayag</b> <span class="fq-dash">—</span> 20 oz</li></ul>' },
  { cat: 'drinks',
    q: 'What\'s the difference between Spanish Latte and Mocha Kopi?',
    a: '<p>Spanish Latte combines espresso, fresh milk, and condensed milk. Mocha Kopi combines espresso, milk, and chocolate.</p>' },

  /* ---------- C · Iscombo ---------- */
  { cat: 'iscombo',
    q: 'What is an Iscombo?',
    a: '<p>It\'s a convenient combination of selected Iskafe treats and drinks bundled into one set.</p>' },
  { cat: 'iscombo',
    q: 'What Iscombo sets are available?',
    a: faqSetList,
    link: ['Try our Iscombo!', 'order.html'] },
  { cat: 'iscombo',
    q: 'Can I build my own combination?',
    a: '<p>Yes! Use our Build My Own feature to choose pastries, drinks, and desserts and see your basket total.</p>',
    link: ['Build my own', 'order.html#2'] },

  /* ---------- C · Ordering ---------- */
  { cat: 'ordering',
    q: 'How do I place my order?',
    a: '<p>Choose a set or build your own combination through our ordering page, enter your name, and present your order details to our crew at the counter.</p>',
    link: ['Go to the order page', 'order.html'] },

  /* ---------- D · About Iskafe ---------- */
  { cat: 'about',
    q: 'Where is Iskafe located?',
    a: '<p>143 Don Fabian, Commonwealth, Quezon City, 1121 Metro Manila.</p>',
    link: ['Visit us', 'index.html#3'] },
  { cat: 'about',
    q: 'Who can visit Iskafe?',
    a: '<p>Everyone is welcome! Iskafe is designed as a cozy place for students and anyone looking for affordable Filipino merienda.</p>' }
];

/* ---------- NOT PUBLISHED · waiting for the business to confirm the answers ----------
   Nothing below is shown on the site, and none of it should be answered by guesswork. */
const FAQ_PENDING = [
  { cat: 'ordering', q: 'Do you accept GCash?',                  a: null },
  { cat: 'ordering', q: 'Can I reserve products?',               a: null },
  { cat: 'ordering', q: 'Do you offer delivery?',                a: null },
  { cat: 'pastries', q: 'Do your products contain allergens?',   a: null },
  { cat: 'drinks',   q: 'Are customized drinks available?',      a: null },
  { cat: 'pastries', q: 'How long do your pastries stay fresh?', a: null }
];
