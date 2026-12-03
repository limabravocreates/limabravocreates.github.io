(function(){var P=[['index.html','Overview'],['competitors.html','Competitor pain points'],['segments.html','Segments and journeys'],['reviews.html','Tool review analyser']];
var here=location.pathname.split('/').pop()||'index.html';
document.getElementById('nav').innerHTML=P.map(function(x){return '<a href="'+x[0]+'"'+(x[0]===here?' class="on"':'')+'>'+x[1]+'</a>'}).join('');})();
