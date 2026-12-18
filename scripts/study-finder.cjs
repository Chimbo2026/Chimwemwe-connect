const fields=require('../src/data/study-finder.js').fields;
const scripts='<script src="/src/data/study-finder.js"></script><script defer src="/src/ui/study-finder.js"></script>';
const style='<link rel="stylesheet" href="/src/ui/study-finder.css">';
function finder(){
 return '<div class="sf-page"><p class="sf-kicker">Study planning</p><h1>Find your university</h1><p>Explore universities by subject, teaching language and annual budget.</p>'+
 '<form id="study-finder-form" class="sf-panel"><div class="sf-fields">'+
 '<label>Subject<select name="field"><option value="">All subjects</option></select></label>'+
 '<label>Study level<select name="degree"><option value="">Not decided</option><option>Bachelor’s</option><option>Master’s</option><option>PhD</option></select></label>'+
 '<label>Teaching language<select name="language"><option value="">Any language</option><option value="en">English</option><option value="zh">Chinese</option></select></label>'+
 '<label>Annual tuition + room budget<select name="budget"><option value="">Any budget</option>'+[25000,35000,50000,75000].map(n=>'<option value="'+n+'">Up to ¥'+n.toLocaleString('en-US')+'</option>').join('')+'</select></label>'+
 '<label>Academic average (optional)<input name="grade" maxlength="60" placeholder="e.g. 75% or 3.2/4"></label></div>'+
 '<p class="sf-note">Study level and grades are saved for planning. Verified program entry thresholds are unavailable here, so results do not assess admission eligibility. Unknown teaching languages need confirmation. Budget matches use the lowest published tuition and room estimates.</p>'+
 '<button class="sf-button" type="submit">Save study preferences</button><p id="study-finder-status" role="status"></p></form>'+
 '<h2>Universities to explore</h2><div id="study-finder-results" class="sf-results" aria-live="polite"></div><p><a href="/student-dashboard">Open my dashboard →</a></p></div>'+'<script src="/src/data/universities.js"></script>'+scripts;
}
function deadlineTool(){
 return '<div class="sf-panel sf-deadline" id="personal-deadline"><p class="sf-kicker">Personal countdown</p><h3>Track a date you have confirmed</h3><p>Enter your program’s closing date from its official notice. This countdown is saved in this browser.</p>'+
 '<form id="personal-deadline-form" class="sf-fields"><label>Program or university<input name="label" maxlength="80" required placeholder="e.g. Southeast University"></label><label>Confirmed closing date<input name="date" type="date" required></label><button type="submit" class="sf-button">Save countdown</button><button type="button" id="deadline-clear" class="sf-button sf-secondary">Clear</button></form><p id="deadline-result" role="status"></p></div>';
}
module.exports={finder,deadlineTool,scripts,style};
