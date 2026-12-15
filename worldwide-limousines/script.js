(function(){
var $=function(s,c){return(c||document).querySelector(s)},$$=function(s,c){return[].slice.call((c||document).querySelectorAll(s))};
var reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;

var nav=$('#nav'),burger=$('#burger'),menu=$('#menu');
addEventListener('scroll',function(){nav.classList.toggle('solid',scrollY>60)},{passive:true});
burger.addEventListener('click',function(){var o=menu.classList.toggle('open');burger.setAttribute('aria-expanded',o);burger.setAttribute('aria-label',o?'Close menu':'Open menu')});
$$('a',menu).forEach(function(a){a.addEventListener('click',function(){menu.classList.remove('open');burger.setAttribute('aria-expanded',false)})});

$$('.cap h1').forEach(function(h){var t=h.textContent.trim().split(/\s+/);h.innerHTML=t.map(function(w,i){return'<span class="w" style="--i:'+i+'">'+w+'</span>'}).join(' ')});

var slides=$$('.slide'),caps=$$('.cap'),i=0,playing=!reduce,timer;
function go(n){slides[i].classList.remove('on');caps[i].classList.remove('on');i=(n+slides.length)%slides.length;slides[i].classList.add('on');caps[i].classList.add('on');$('#count').textContent='0'+(i+1)+' / 0'+slides.length}
function start(){clearInterval(timer);if(playing)timer=setInterval(function(){go(i+1)},6500)}
$('#next').onclick=function(){go(i+1);start()};
$('#prev').onclick=function(){go(i-1);start()};
var pb=$('#pause');pb.textContent=playing?'Pause':'Play';
pb.onclick=function(){playing=!playing;pb.textContent=playing?'Pause':'Play';pb.setAttribute('aria-label',playing?'Pause slideshow':'Play slideshow');start()};
start();

var base='https://www.worldwidelimousines.de/city/';
var R=[
{t:'Make Flying Visits to Europe',img:'city_header_paris.webp',c:[['London','executive-transportation-london'],['Frankfurt','chauffeured-transportation-frankfurt'],['Brussels','chauffeured-transportation-brussels'],['Paris','executive-transportation-paris'],['Copenhagen','chauffeured-transportation-copenhagen'],['Berlin','limousine-service-berlin'],['Rome','chauffeured-transportation-rome'],['Vienna','executive-transportation-vienna'],['Warsaw','chauffeured-transportation-warsaw'],['Dublin','executive-transportation-dublin']]},
{t:'Relaxed Business in North America',img:'city_header_NewYork-2.webp',c:[['New York','premium-chauffeured-transportation-new-york'],['Toronto','limousine-service-toronto'],['Chicago','limousine-service-chicago'],['Los Angeles','limousine-service-los-angeles'],['Vancouver','limousine-service-vancouver'],['Miami','limousine-service-miami'],['Boston','limousine-service-boston'],['San Francisco','limousine-service-san-francisco'],['Philadelphia','philadelphia'],['Las Vegas','limousine-service-las-vegas']]},
{t:'Absolute Flexibility in Asia',img:'singapore-header-new.webp',q:1,c:[['Hong Kong','limousine-service-hong-kong'],['Singapore','executive-transportation-service-singapore'],['Dubai','luxury-limousine-service-dubai'],['Taipei','executive-transportation-service-taipei'],['Tokyo','executive-transportation-service-tokyo'],['Delhi','premier-limousine-service-delhi'],['Beijing','limousine-service-beijing'],['Seoul','executive-transportation-service-seoul'],['Shanghai','executive-transportation-service-shanghai']]},
{t:'Safe Travel in South America',img:'city_tile3_hongkong.webp',c:[['Rio de Janeiro','limousine-service-rio-de-janeiro'],['São Paulo','limousine-service-sao-paulo'],['Mexico City','mexico-city'],['Buenos Aires','limousine-service-buenos-aires'],['Santiago','limousine-service-santiago']]},
{t:'Sailing Fast in Oceania',img:'city_header_toronto-3.webp',c:[['Sydney','limousine-service-sydney'],['Auckland','limousine-service-auckland'],['Melbourne','limousine-service-melbourne']]},
{t:'Make Friends in Africa',img:'city_header_dubai-2.webp',c:[['Johannesburg','limousine-service-johannesburg'],['Cape Town','limousine-service-cape-town'],['Rabat','rabat']]}
];
var tabs=$$('.tabs button'),rimg=$('#rimg');
function region(n){
  var r=R[n];
  tabs.forEach(function(b,k){b.setAttribute('aria-selected',k===n)});
  rimg.style.opacity=0;
  setTimeout(function(){rimg.src='https://www.worldwidelimousines.de/wp-content/uploads/2024/02/'+r.img;rimg.alt=tabs[n].textContent;rimg.style.opacity=1},200);
  $('#rtitle').textContent=r.t;
  $('#rcities').innerHTML=r.c.map(function(c){return'<li><a href="'+base+c[1]+'">'+c[0]+'</a></li>'}).join('');
  $('#rquote').hidden=!r.q;
}
tabs.forEach(function(b,k){b.onclick=function(){region(k)}});
region(0);

var logos=['four-seasons.svg','bmw.svg','allianz.svg','mercedes-benz.svg','emirates.svg','brand_american_express.svg','brand_audi.svg','brand_bertelsmann.svg','brand_BSH.svg','brand_europaische.svg','brand_fresenius.svg','brand_ING_DiBa.svg','brand_KfW_new-1.png','brand_KMW.svg','brand_knauf.svg','brand_munchener.svg','ph-new.png','brand_SAP.svg','brand_schwarz.svg','brand_siemens.svg','brand_steigenberger.svg','brand_telekom.svg'];
var h=logos.map(function(f){return'<img loading="lazy" src="https://www.worldwidelimousines.de/wp-content/uploads/2024/03/'+f+'" alt="">'}).join('');
$('#track').innerHTML=h+h;
var mq=$('#marq'),mp=$('#mpause');
if(reduce){mq.classList.add('paused');mp.hidden=true}
mp.onclick=function(){var p=mq.classList.toggle('paused');mp.textContent=p?'Play logos':'Pause logos'};

var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12});
$$('.rv').forEach(function(el){io.observe(el)});
})();
