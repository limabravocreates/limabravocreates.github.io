(function(){var P=[['/','Overview','index.html#/'],['/proposal','Proposal budget builder','index.html#/proposal'],['r','Review analyser','reviews.html']];
var here=location.pathname.split('/').pop()||'index.html';var map={'reviews.html':'r'};var k=map[here];
document.getElementById('nav').innerHTML=P.map(function(x){return '<a href="'+x[2]+'"'+(x[0]===k?' class="on"':'')+'>'+x[1]+'</a>'}).join('');var a=document.querySelector('#nav a.on'),n=document.getElementById('nav');if(a)n.scrollLeft=Math.max(0,a.offsetLeft-24);})();
