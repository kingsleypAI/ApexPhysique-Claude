function openYT(vid_id, exerciseName){
  // Prefer an exercise-specific search so stale/private video IDs cannot leave dead demos.
  var query=(exerciseName ? exerciseName+' exercise tutorial' : '');
  var webUrl=query
    ? 'https://www.youtube.com/results?search_query='+encodeURIComponent(query)
    : 'https://www.youtube.com/watch?v='+encodeURIComponent(vid_id||'');
  window.open(webUrl,'_blank','noopener');
}
