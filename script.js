// Basic movie explorer with local dataset, search, filter, sort and favorites

const state = {
  page: 1,
  pageSize: 12,
  tab: 'discover',
  query: '',
  genre: '',
  minRating: 0,
  sort: 'popularity.desc',
  favorites: new Set(JSON.parse(localStorage.getItem('favorites') || '[]')),
};

const elements = {
  status: document.getElementById('status'),
  discover: document.getElementById('discover'),
  favorites: document.getElementById('favorites'),
  cardTemplate: document.getElementById('cardTemplate'),
  loadMore: document.getElementById('loadMore'),
  search: document.getElementById('searchInput'),
  clearSearch: document.getElementById('clearSearch'),
  genreFilter: document.getElementById('genreFilter'),
  ratingFilter: document.getElementById('ratingFilter'),
  sortSelect: document.getElementById('sortSelect'),
  refreshBtn: document.getElementById('refreshBtn'),
  tabs: Array.from(document.querySelectorAll('.tab')),
};

// Mock movie dataset (subset, no external API required)
const MOVIES = [
  { id: 1, title: 'Inception', year: 2010, genres: ['Action', 'Sci-Fi'], rating: 8.8, popularity: 93, poster: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ7g2MW_GYbDXhIxnKXFyKnRCZv_yDL7lg1GQ&s', overview: 'A thief who steals corporate secrets through dream-sharing technology is given the inverse task of planting an idea.' },
  { id: 2, title: 'Interstellar', year: 2014, genres: ['Adventure', 'Drama', 'Sci-Fi'], rating: 8.6, popularity: 90, poster: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS0zt0lp-O3XdL8zzdrEvyzmcl6kOwfgbv4xQ&s', overview: 'Explorers travel through a wormhole in space in an attempt to ensure humanity’s survival.' },
  { id: 3, title: 'The Dark Knight', year: 2008, genres: ['Action', 'Crime', 'Drama'], rating: 9.0, popularity: 99, poster: 'https://image.tmdb.org/t/p/w500/qJ2tW6WMUDux911r6m7haRef0WH.jpg', overview: 'Batman faces the Joker, a criminal mastermind who thrusts Gotham into anarchy.' },
  { id: 4, title: 'The Shawshank Redemption', year: 1994, genres: ['Drama'], rating: 9.3, popularity: 88, poster: 'https://image.tmdb.org/t/p/w500/q6y0Go1tsGEsmtFryDOJo3dEmqu.jpg', overview: 'Two imprisoned men bond over a number of years, finding solace and eventual redemption.' },
  { id: 5, title: 'Pulp Fiction', year: 1994, genres: ['Crime', 'Drama'], rating: 8.9, popularity: 86, poster: 'https://upload.wikimedia.org/wikipedia/en/3/3b/Pulp_Fiction_%281994%29_poster.jpg', overview: 'The lives of two mob hitmen, a boxer, a gangster and his wife intertwine in four tales.' },
  { id: 6, title: 'The Matrix', year: 1999, genres: ['Action', 'Sci-Fi'], rating: 8.7, popularity: 92, poster: 'https://image.tmdb.org/t/p/w500/f89U3ADr1oiB1s9GkdPOEpXUk5H.jpg', overview: 'A computer hacker learns about the true nature of his reality and his role in the war.' },
  { id: 7, title: 'Fight Club', year: 1999, genres: ['Drama'], rating: 8.8, popularity: 84, poster: 'https://image.tmdb.org/t/p/w500/bptfVGEQuv6vDTIMVCHjJ9Dz8PX.jpg', overview: 'An insomniac office worker and a soap maker form an underground fight club.' },
  { id: 8, title: 'Forrest Gump', year: 1994, genres: ['Drama', 'Romance'], rating: 8.8, popularity: 85, poster: 'https://image.tmdb.org/t/p/w500/saHP97rTPS5eLmrLQEcANmKrsFl.jpg', overview: 'Forrest Gump, a man with a low IQ, recounts the early years of his life.' },
  { id: 9, title: 'The Godfather', year: 1972, genres: ['Crime', 'Drama'], rating: 9.2, popularity: 87, poster: 'https://image.tmdb.org/t/p/w500/3bhkrj58Vtu7enYsRolD1fZdja1.jpg', overview: 'Don Vito Corleone transfers control of his clandestine empire to his reluctant son.' },
  { id: 10, title: 'The Godfather Part II', year: 1974, genres: ['Crime', 'Drama'], rating: 9.0, popularity: 80, poster: 'https://image.tmdb.org/t/p/w500/amvmeQWheahG3StKwIE1f7jRnkZ.jpg', overview: 'The early life and career of Vito Corleone is portrayed while his son expands the family crime syndicate.' },
  { id: 11, title: 'The Green Mile', year: 1999, genres: ['Crime', 'Drama', 'Fantasy'], rating: 8.6, popularity: 79, poster: 'https://image.tmdb.org/t/p/w500/velWPhVMQeQKcxggNEU8YmIo52R.jpg', overview: 'The lives of guards on Death Row are affected by one of their charges: a black man accused of child murder and rape.' },
  { id: 12, title: 'Se7en', year: 1995, genres: ['Crime', 'Drama', 'Mystery'], rating: 8.6, popularity: 82, poster: 'https://image.tmdb.org/t/p/w500/6yoghtyTpznpBik8EngEmJskVUO.jpg', overview: 'Two detectives hunt a serial killer who uses the seven deadly sins as his motives.' },
  { id: 13, title: 'The Lord of the Rings: The Fellowship of the Ring', year: 2001, genres: ['Adventure', 'Fantasy'], rating: 8.8, popularity: 98, poster: 'https://image.tmdb.org/t/p/w500/6oom5QYQ2yQTMJIbnvbkBL9cHo6.jpg', overview: 'A meek Hobbit from the Shire and his companions set out to destroy the One Ring.' },
  { id: 14, title: 'The Lord of the Rings: The Two Towers', year: 2002, genres: ['Adventure', 'Fantasy'], rating: 8.7, popularity: 95, poster: 'https://image.tmdb.org/t/p/w500/5VTN0pR8gcqV3EPUHHfMGnJYN9L.jpg', overview: 'While Frodo and Sam edge closer to Mordor, the divided fellowship makes a stand.' },
  { id: 15, title: 'The Lord of the Rings: The Return of the King', year: 2003, genres: ['Adventure', 'Fantasy'], rating: 9.0, popularity: 100, poster: 'https://image.tmdb.org/t/p/w500/rCzpDGLbOoPwLjy3OAm5NUPOTrC.jpg', overview: 'Gandalf and Aragorn lead the World of Men against Sauron’s army to draw his gaze.' },
  { id: 16, title: 'Parasite', year: 2019, genres: ['Drama', 'Thriller'], rating: 8.5, popularity: 83, poster: 'https://image.tmdb.org/t/p/w500/7IiTTgloJzvGI1TAYymCfbfl3vT.jpg', overview: 'Greed and class discrimination threaten the newly formed symbiotic relationship.' },
  { id: 17, title: 'Whiplash', year: 2014, genres: ['Drama', 'Music'], rating: 8.5, popularity: 75, poster: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSP84YZtk6WteBd3KpAKCqEEK_AhRvgOky_SQ&s', overview: 'A promising young drummer enrolls at a cut-throat music conservatory.' },
  { id: 18, title: 'Joker', year: 2019, genres: ['Crime', 'Drama', 'Thriller'], rating: 8.4, popularity: 94, poster: 'https://image.tmdb.org/t/p/w500/udDclJoHjfjb8Ekgsd4FDteOkCU.jpg', overview: 'In Gotham City, Arthur Fleck, a mentally troubled comedian, embarks on a downward spiral.' },
  { id: 19, title: 'Avatar', year: 2009, genres: ['Action', 'Adventure', 'Sci-Fi'], rating: 7.8, popularity: 97, poster: 'https://m.media-amazon.com/images/M/MV5BMDEzMmQwZjctZWU2My00MWNlLWE0NjItMDJlYTRlNGJiZjcyXkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg', overview: 'A paraplegic Marine dispatched to the moon Pandora is torn between following his orders and protecting the world.' },
  { id: 20, title: 'Spirited Away', year: 2001, genres: ['Animation', 'Fantasy'], rating: 8.6, popularity: 78, poster: 'https://image.tmdb.org/t/p/w500/39wmItIWsg5sZMyRUHLkWBcuVCM.jpg', overview: 'During her family’s move to the suburbs, a sullen 10-year-old girl wanders into a world ruled by gods.' },
  { id: 21, title: 'The Lion King', year: 1994, genres: ['Animation', 'Adventure', 'Drama'], rating: 8.5, popularity: 88, poster: 'https://image.tmdb.org/t/p/w500/sKCr78MXSLixwmZ8DyJLrpMsd15.jpg', overview: 'Lion prince Simba and his father are targeted by his bitter uncle.' },
  { id: 22, title: 'Gladiator', year: 2000, genres: ['Action', 'Adventure', 'Drama'], rating: 8.5, popularity: 89, poster: 'https://image.tmdb.org/t/p/w500/ty8TGRuvJLPUmAR1H1nRIsgwvim.jpg', overview: 'A former Roman General sets out to exact vengeance against the corrupt emperor.' },
  { id: 23, title: 'The Prestige', year: 2006, genres: ['Drama', 'Mystery', 'Sci-Fi'], rating: 8.5, popularity: 76, poster: 'https://upload.wikimedia.org/wikipedia/en/thumb/d/d2/Prestige_poster.jpg/250px-Prestige_poster.jpg', overview: 'After a tragic accident, two stage magicians engage in a battle to create the ultimate illusion.' },
  { id: 24, title: 'Coco', year: 2017, genres: ['Animation', 'Adventure', 'Family'], rating: 8.4, popularity: 77, poster: 'https://image.tmdb.org/t/p/w500/gGEsBPAijhVUFoiNpgZXqRVWJt2.jpg', overview: 'Aspiring musician Miguel enters the Land of the Dead to find his great-great-grandfather.' },
  { id: 25, title: 'Mad Max: Fury Road', year: 2015, genres: ['Action', 'Adventure', 'Sci-Fi'], rating: 8.1, popularity: 91, poster: 'https://image.tmdb.org/t/p/w500/8tZYtuWezp8JbcsvHYO0O46tFbo.jpg', overview: 'In a post-apocalyptic wasteland, Max teams up with a mysterious woman to flee a cult leader.' },
  { id: 26, title: 'La La Land', year: 2016, genres: ['Comedy', 'Drama', 'Music'], rating: 8.0, popularity: 74, poster: 'https://image.tmdb.org/t/p/w500/uDO8zWDhfWwoFdKS4fzkUJt0Rf0.jpg', overview: 'While navigating their careers in Los Angeles, a pianist and an actress fall in love.' },
  { id: 27, title: 'Avengers: Endgame', year: 2019, genres: ['Action', 'Adventure', 'Sci-Fi'], rating: 8.4, popularity: 99, poster: 'https://image.tmdb.org/t/p/w500/or06FN3Dka5tukK1e9sl16pB3iy.jpg', overview: 'The Avengers assemble once more to reverse Thanos’s actions and restore balance.' },
  { id: 28, title: 'The Social Network', year: 2010, genres: ['Biography', 'Drama'], rating: 7.7, popularity: 70, poster: 'https://m.media-amazon.com/images/M/MV5BMjlkNTE5ZTUtNGEwNy00MGVhLThmZjMtZjU1NDE5Zjk1NDZkXkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg', overview: 'The story of the founders of the social-networking website, Facebook.' },
  { id: 29, title: 'The Departed', year: 2006, genres: ['Crime', 'Drama', 'Thriller'], rating: 8.5, popularity: 82, poster: 'https://image.tmdb.org/t/p/w500/jyAgiqVSx5fl0NNj7WoGGKweXrL.jpg', overview: 'An undercover cop and a mole in the police attempt to identify each other.' },
  { id: 30, title: 'City of God', year: 2002, genres: ['Crime', 'Drama'], rating: 8.6, popularity: 72, poster: 'https://image.tmdb.org/t/p/w500/k7eYdWvhYQyRQoU2TB2A2Xu2TfD.jpg', overview: 'In the slums of Rio, two kids take different paths as one becomes a photographer and the other a kingpin.' },
];

// derive a deterministic price for each movie (no API needed)
function computePrice(m){
  const popularityFactor = (m.popularity || 0) / 100; // 0..1
  const ratingFactor = (m.rating || 0) - 7;           // -inf..+
  const recency = Math.max(0, 1 - Math.max(0, (new Date().getFullYear() - m.year) / 25)); // newer => closer to 1
  const base = 6 + ratingFactor * 1.0 + popularityFactor * 6 + recency * 2; // around 4..18
  const price = Math.min(19.99, Math.max(2.99, base));
  return Math.round(price * 100) / 100;
}
MOVIES.forEach(m => { m.price = computePrice(m); });

// Build genre options
(function initGenres(){
  const genres = Array.from(new Set(MOVIES.flatMap(m => m.genres))).sort();
  for(const g of genres){
    const opt = document.createElement('option');
    opt.value = g; opt.textContent = g;
    elements.genreFilter.appendChild(opt);
  }
})();

// Helpers
const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
const bySort = (key) => {
  switch(key){
    case 'popularity.desc': return (a,b)=> b.popularity - a.popularity;
    case 'vote_average.desc': return (a,b)=> b.rating - a.rating;
    case 'release_date.desc': return (a,b)=> b.year - a.year;
    case 'title.asc': return (a,b)=> a.title.localeCompare(b.title);
    case 'price.asc': return (a,b)=> (a.price ?? 0) - (b.price ?? 0);
    case 'price.desc': return (a,b)=> (b.price ?? 0) - (a.price ?? 0);
    default: return (a,b)=>0;
  }
};

function saveFavorites(){
  localStorage.setItem('favorites', JSON.stringify(Array.from(state.favorites)));
}

function isFavorite(id){ return state.favorites.has(id); }
function toggleFavorite(id){
  if(isFavorite(id)) state.favorites.delete(id); else state.favorites.add(id);
  saveFavorites();
}

function filterAndSort(){
  const q = state.query.trim().toLowerCase();
  let list = MOVIES.filter(m => (
    (!q || m.title.toLowerCase().includes(q)) &&
    (!state.genre || m.genres.includes(state.genre)) &&
    (m.rating >= state.minRating)
  ));
  list.sort(bySort(state.sort));
  return list;
}

function paginate(list){
  const start = (state.page - 1) * state.pageSize;
  return list.slice(start, start + state.pageSize);
}

function formatGenres(genres){
  return genres.join(', ');
}

function renderStatus(msg){ elements.status.textContent = msg || ''; }

function createCard(movie){
  const tpl = elements.cardTemplate.content.cloneNode(true);
  const card = tpl.querySelector('.card');
  const img = tpl.querySelector('.poster');
  const title = tpl.querySelector('.title');
  const year = tpl.querySelector('.year');
  const genres = tpl.querySelector('.genres');
  const rating = tpl.querySelector('.rating');
  const overview = tpl.querySelector('.overview');
  const favBtn = tpl.querySelector('.fav-toggle');

  card.dataset.id = movie.id;
  img.src = movie.poster;
  img.alt = `${movie.title} poster`;
  title.textContent = movie.title;
  year.textContent = movie.year;
  genres.textContent = formatGenres(movie.genres);
  rating.textContent = movie.rating.toFixed(1);
  overview.textContent = movie.overview;

  // add price badge bottom-right over poster
  const price = (typeof movie.price === 'number') ? movie.price : 0;
  const priceBadge = document.createElement('div');
  priceBadge.className = 'badge price-badge';
  priceBadge.textContent = `${price.toFixed(2)}`;
  priceBadge.setAttribute('aria-label', `Price ${price.toFixed(2)}`);
  priceBadge.style.top = 'auto';
  priceBadge.style.left = 'auto';
  priceBadge.style.bottom = '8px';
  priceBadge.style.right = '8px';
  tpl.querySelector('.poster-wrap').appendChild(priceBadge);

  if(isFavorite(movie.id)) favBtn.classList.add('active');
  favBtn.addEventListener('click', (e)=>{
    e.stopPropagation();
    toggleFavorite(movie.id);
    favBtn.classList.toggle('active', isFavorite(movie.id));
    if(state.tab === 'favorites') renderFavorites();
  });

  return tpl;
}

function renderDiscover(reset=false){
  if(reset){ elements.discover.innerHTML=''; state.page = 1; }
  const list = filterAndSort();
  const pageItems = paginate(list);

  for(const m of pageItems){ elements.discover.appendChild(createCard(m)); }

  const hasMore = state.page * state.pageSize < list.length;
  elements.loadMore.disabled = !hasMore;
  elements.loadMore.style.display = hasMore ? 'block' : (list.length ? 'none' : 'block');

  renderStatus(list.length ? `${list.length} result${list.length!==1?'s':''}` : 'No results');
}

function renderFavorites(){
  const favList = MOVIES.filter(m => isFavorite(m.id));
  elements.favorites.innerHTML = '';
  if(favList.length === 0){
    elements.favorites.innerHTML = '<p style="grid-column: 1 / -1; color: var(--muted);">No favorites yet. Add some from Discover.</p>';
  } else {
    favList.sort(bySort(state.sort));
    for(const m of favList){ elements.favorites.appendChild(createCard(m)); }
  }
  renderStatus(`${favList.length} favorite${favList.length!==1?'s':''}`);
}

function switchTab(tab){
  state.tab = tab;
  for(const t of elements.tabs){ t.classList.toggle('active', t.dataset.tab === tab); t.setAttribute('aria-pressed', String(t.dataset.tab === tab)); }
  elements.discover.classList.toggle('hidden', tab !== 'discover');
  elements.favorites.classList.toggle('hidden', tab !== 'favorites');
  elements.loadMore.classList.toggle('hidden', tab !== 'discover');
  if(tab === 'favorites') renderFavorites(); else renderDiscover(true);
}

// Bind UI
(function bindUI(){
  // Ensure price sort options exist without editing HTML
  (function(){
    const opts = Array.from(elements.sortSelect.options);
    let asc = opts.find(o=>o.value==='price.asc');
    let desc = opts.find(o=>o.value==='price.desc');
    if(!asc){
      asc = new Option('Price: $ Low → High','price.asc');
      elements.sortSelect.add(asc);
    } else {
      asc.text = 'Price: $ Low → High';
    }
    if(!desc){
      desc = new Option('Price: $ High → Low','price.desc');
      elements.sortSelect.add(desc);
    } else {
      desc.text = 'Price: $ High → Low';
    }
  })();
  elements.tabs.forEach(btn=> btn.addEventListener('click', ()=> switchTab(btn.dataset.tab)));
  elements.loadMore.addEventListener('click', ()=> { state.page++; renderDiscover(); });
  elements.search.addEventListener('input', (e)=>{ state.query = e.target.value; renderDiscover(true); });
  elements.clearSearch.addEventListener('click', ()=>{ elements.search.value=''; state.query=''; renderDiscover(true); });
  elements.genreFilter.addEventListener('change', (e)=>{ state.genre = e.target.value; renderDiscover(true); });
  elements.ratingFilter.addEventListener('change', (e)=>{ state.minRating = Number(e.target.value); renderDiscover(true); });
  elements.sortSelect.addEventListener('change', (e)=>{ state.sort = e.target.value; if(state.tab==='favorites') renderFavorites(); else renderDiscover(true); });
  elements.refreshBtn.addEventListener('click', ()=>{ renderDiscover(true); });
})();

// Initial render
renderDiscover(true);
