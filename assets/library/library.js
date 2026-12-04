(function () {
  "use strict";
  function translated(tag, values) {
    var el = document.createElement(tag);
    ["ru","en","he"].forEach(function (l) {
      var span=document.createElement("span"); span.dataset.lang=l;
      if(l==="he"){span.lang="he";span.dir="rtl";}
      span.textContent=values[l] || values.ru || values.en || "";
      el.appendChild(span);
    });
    return el;
  }
  function validUrl(raw) {
    if(typeof raw!=="string" || !raw.trim()) return null;
    try {
      var u=new URL(raw,document.baseURI);
      if(u.protocol==="https:" || (u.protocol==="http:" && u.origin===location.origin))return u;
    } catch(e){}
    return null;
  }
  function render(item) {
    var host=document.querySelector('[data-library-category="'+item.category+'"]');
    if(!host)return;
    var entry=document.createElement("article");entry.className="library-entry";
    var format=document.createElement("span");format.className="library-format";format.textContent=item.format;
    entry.append(format,translated("h3",item.title),translated("p",item.description));
    var url=validUrl(item.url);
    if(url){
      var actions=document.createElement("div");actions.className="library-actions";
      function addAction(labels, open) {
        var a=translated("a",labels);a.className="btn btn-accent library-action";a.href=url.href;
        if(open || url.origin!==location.origin){a.target="_blank";a.rel="noopener noreferrer";}else{a.download="";}
        actions.append(a);
      }
      var formatName=String(item.format || "").toUpperCase();
      if(item.category==="audio"){
        addAction({ru:"Слушать на YouTube",en:"Listen on YouTube",he:"האזנה ב־YouTube"},true);
      }else if(item.category==="books"){
        if(formatName==="PDF")addAction({ru:"Читать PDF",en:"Read PDF",he:"קריאת PDF"},true);
        addAction({ru:"Скачать "+formatName,en:"Download "+formatName,he:"הורדת "+formatName},false);
      }else{
        addAction({ru:"Скачать для macOS",en:"Download for macOS",he:"הורדה ל־macOS"},false);
      }
      entry.append(actions);
    }else{
      var p=translated("span",{ru:"Готовится к публикации",en:"Coming soon",he:"בקרוב"});p.className="library-pending";entry.append(p);
    }
    host.append(entry);
  }
  var status=document.getElementById("library-status");
  fetch("assets/library/catalog.json",{cache:"no-cache"}).then(function(r){if(!r.ok)throw Error("Catalog unavailable");return r.json();}).then(function(items){
    if(!Array.isArray(items))throw Error("Invalid catalog");
    items.forEach(function(item){if(item && ["books","audio","software"].includes(item.category) && item.title && item.description)render(item);});
    status.hidden=true;
  }).catch(function(){status.replaceChildren(translated("span",{ru:"Каталог временно недоступен.",en:"The catalog is temporarily unavailable.",he:"הקטלוג אינו זמין כרגע."}));});
})();