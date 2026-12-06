// Preserve the existing owner-tip form as an explicitly local preview.
(function () {
  const $ = id => document.getElementById(id);
  const option = (value,label=value) => { const el=document.createElement('option'); el.value=value; el.textContent=label; return el; };
  [...new Set(VEHICLES.map(v=>`${v.make} ${v.model}`))].sort().forEach(v=>$('vehicle-options').append(option(v)));
  TASKS.forEach(t=>$('task').append(option(t.id,t.title)));
  [...new Set(TASKS.flatMap(t=>t.tools))].sort().forEach(t=>$('tools').append(option(t)));
  for(let score=1;score<=10;score++) $('rating').append(option(String(score)));
  $('rating').value='5';
  document.querySelector('.rating-feedback').textContent='5 out of 10';
  $('rating').addEventListener('change',()=>document.querySelector('.rating-feedback').textContent=`${$('rating').value} out of 10`);
  $('tip-form').addEventListener('submit',event=>{
    event.preventDefault();
    $('pv-byline').textContent=`${$('first-name').value} ${$('last-initial').value.toUpperCase()}.`;
    $('pv-vehicle').textContent=$('vehicle').value;
    $('pv-task').textContent=$('task').selectedOptions[0].textContent;
    $('pv-tools').textContent=`Tools: ${[...$('tools').selectedOptions].map(o=>o.textContent).join(', ')||'None selected'}`;
    $('pv-rating').textContent=`Rating: ${$('rating').value}/10`;
    $('pv-notes').textContent=$('notes').value;
    $('tip-preview').hidden=false;
    $('preview-heading').focus({preventScroll:true});
    $('tip-preview').scrollIntoView({block:'start',behavior:'smooth'});
  });
})();
