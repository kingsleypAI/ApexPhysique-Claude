// ── MOTIVATION & ILLNESS SUPPORT ──────────────────────────────────
var MOTIV_KEY = 'apx_motiv_v1';
var MOTIV_CONTENT = {
  normal: '<div style="font-size:12px;color:var(--mid);">Keep showing up, focus on good reps and let your logged progress do the talking.</div>',
  low: '<div style="display:flex;flex-direction:column;gap:10px;">'
    + '<div style="font-size:13px;font-weight:700;color:var(--white);margin-bottom:4px;">Motivation is temporary. Keep the habit.</div>'
    + '<div style="font-size:12px;color:var(--mid);line-height:1.7;">You do not need a perfect session. A steady week of training, food and recovery beats one all-or-nothing day.</div>'
    + '<div style="background:var(--surface);border-radius:8px;padding:10px 12px;">'
    + '<div style="font-size:10px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:var(--accent-text);margin-bottom:6px;">When motivation is low</div>'
    + '<div style="display:flex;flex-direction:column;gap:6px;">'
    + '<div style="font-size:12px;color:var(--mid);">① <strong style="color:var(--white);">Start small.</strong> Warm up and reassess; a shorter session still counts.</div>'
    + '<div style="font-size:12px;color:var(--mid);">② <strong style="color:var(--white);">Follow the plan.</strong> Keep the prescribed exercises and avoid chasing extra volume.</div>'
    + '<div style="font-size:12px;color:var(--mid);">③ <strong style="color:var(--white);">Track real progress.</strong> Use your check-ins and logged lifts, not old headline numbers.</div>'
    + '</div></div>'
    + '<div style="font-size:11px;color:var(--mid);line-height:1.6;"><strong style="color:var(--white);">Remember the goal.</strong> Build a lean, strong V-taper physique while keeping training sustainable.</div></div>',
  ill: '<div style="display:flex;flex-direction:column;gap:10px;">'
    + '<div style="font-size:13px;font-weight:700;color:var(--white);">Rest. Recover. Return gradually.</div>'
    + '<div style="font-size:12px;color:var(--mid);line-height:1.7;">Do not train through fever, chest symptoms or significant fatigue. Rest, fluids and regular meals matter more than forcing a session.</div>'
    + '<div style="background:var(--surface);border-radius:8px;padding:10px 12px;">'
    + '<div style="font-size:10px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#aaaaaa;margin-bottom:6px;">Recovery basics</div>'
    + '<div style="font-size:12px;color:var(--mid);">• Prioritise sleep and hydration.</div>'
    + '<div style="font-size:12px;color:var(--mid);">• Eat normally; include protein with meals.</div>'
    + '<div style="font-size:12px;color:var(--mid);">• Resume training gradually when you feel well.</div>'
    + '<div style="font-size:12px;color:var(--mid);">• Seek medical advice for severe, persistent or worsening symptoms.</div>'
    + '</div></div>'
};
function setMotivationMode(mode){
  if(!MOTIV_CONTENT[mode])mode='normal';
  localStorage.setItem(MOTIV_KEY,mode);renderMotivationCard(mode);
  ['low','ill','normal'].forEach(function(m){
    var btn=document.getElementById('btnMotiv'+m.charAt(0).toUpperCase()+m.slice(1));if(!btn)return;
    var active=m===mode,colors={low:'var(--accent)',ill:'#aaaaaa',normal:'#9a9a9a'};
    btn.style.background=active?'rgba(255,255,255,0.15)':'var(--surface)';
    btn.style.borderColor=active?colors[m]:'var(--border)';btn.style.color=active?colors[m]:'var(--mid)';
  });
}
function renderMotivationCard(mode){var el=document.getElementById('motivationContent');if(el)el.innerHTML=MOTIV_CONTENT[mode]||MOTIV_CONTENT.normal;}
function initMotivation(){setMotivationMode(localStorage.getItem(MOTIV_KEY)||'low');}
