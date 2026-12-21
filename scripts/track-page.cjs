function renderTrack(){
  return '<p>Enter the reference from your submission to view its current stage and next action.</p>'+
    '<section><form id="reference-form"><label for="reference-number">Application reference</label>'+
    '<input id="reference-number" name="reference" required minlength="20" maxlength="20" pattern="[A-Za-z0-9]{20}" autocomplete="off" spellcheck="false">'+
    '<button type="submit">Check status</button></form><div id="reference-result" role="status" aria-live="polite"></div>'+
    '<noscript><p>JavaScript is needed to check the current status.</p></noscript></section>'+
    '<script type="module" src="/src/ui/reference-tracking.js?v=documents-3"></script>';
}
module.exports={renderTrack};
