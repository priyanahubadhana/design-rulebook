// Sample notes, the same in every trial.
const NOTES=[
{t:'Krebs cycle, step by step',s:'Biology',d:'12 Dec',b:'Acetyl-CoA enters with two carbons. Two leave as CO2 before the loop closes.',l:['Lecture 14','Campbell, ch. 9','Why does it stop without oxygen?']},
{t:'Bayes with a false positive',s:'Statistics',d:'11 Dec',b:'A good test for a rare illness is still wrong most of the time it says yes.',l:['Lecture 9','Problem set 3','What if the illness is common?']},
{t:'Causes of the 1848 revolutions',s:'History',d:'9 Dec',b:'Bad harvests in 1845 and 1846 came first. The politics caught fire afterwards.',l:['Seminar 6','Hobsbawm, ch. 16','Why not in Britain?']},
{t:'Enzyme inhibition',s:'Biology',d:'6 Dec',b:'A competitive inhibitor can be outnumbered. A non-competitive one cannot.',l:['Lecture 12','Campbell, ch. 8','Which kind is aspirin?']},
{t:'Confidence intervals in plain words',s:'Statistics',d:'4 Dec',b:'Ninety-five of a hundred such intervals would hold the true value. This one may not.',l:['Lecture 8','Problem set 2','Why 95?']},
{t:'The Congress of Vienna',s:'History',d:'2 Dec',b:'Five powers redrew the map and then agreed to keep meeting about it.',l:['Seminar 5','Hobsbawm, ch. 5','Who was left out?']}];
const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const mark=(s,q)=>{if(!q)return esc(s);const i=s.toLowerCase().indexOf(q.toLowerCase());return i<0?esc(s):esc(s.slice(0,i))+'<mark>'+esc(s.slice(i,i+q.length))+'</mark>'+esc(s.slice(i+q.length))};
const find=q=>NOTES.filter(n=>[n.t,n.s,n.b,...n.l].join(' ').toLowerCase().includes(q.trim().toLowerCase()));
