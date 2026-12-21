import {renderApplicationProgress} from './timeline-view.js?v=decisions-4';
import {firebaseConfig} from '../data/firebase-config.js';
const form=document.getElementById('reference-form'), output=document.getElementById('reference-result');
const actions={
  'Received':'Wait for the admissions team to review your enquiry.',
  'In review':'Check for any requests from admissions.',
  'Documents needed':'Contact admissions about the requested documents.',
  'Submitted to university':'Wait for the university’s response.',
  'Decision received':'Contact admissions for the decision and next steps.',
  'Closed':'Contact admissions if you need further guidance.'
};
let database;
async function lookup(reference){
  if(!database){
    const [app,firestore]=await Promise.all([
      import('https://www.gstatic.com/firebasejs/11.1.0/firebase-app.js'),
      import('https://www.gstatic.com/firebasejs/11.1.0/firebase-firestore.js')
    ]);
    database={db:firestore.getFirestore(app.initializeApp(firebaseConfig,'reference-tracker')),firestore};
  }
  const {db,firestore}=database;
  const snapshot=await firestore.getDoc(firestore.doc(db,'tracking',reference));
  if (!snapshot.exists()) return null;
  let history=[];
  try {
    const log=await firestore.getDoc(firestore.doc(db,'statusHistory',reference));
    history=log.data()?.events||[];
  } catch {}
  return {tracking:snapshot.data(),history};
}
form.addEventListener('submit',async event=>{
  event.preventDefault();
  const reference=document.getElementById('reference-number').value.trim();
  if(!/^[A-Za-z0-9]{20}$/.test(reference)){output.textContent='Enter the 20-character application reference.';return;}
  const button=form.querySelector('button');button.disabled=true;output.textContent='Checking status…';
  try {
    const found=await lookup(reference);
    if(!found){output.textContent='Reference not found. Check it and try again.';return;}
    const {tracking:result,history}=found;
    const stage=document.createElement('p'), date=document.createElement('p'), next=document.createElement('p');
    stage.textContent='Stage · '+result.status;
    const updated=result.updatedAt?.toDate?.();
    date.textContent='Last updated · '+(updated?updated.toLocaleDateString():'Unavailable');
    next.textContent='Next action · '+(actions[result.status]||'Contact admissions for guidance.');
    const progress=document.createElement('div');
    renderApplicationProgress(progress,history,result.status,result);
    output.replaceChildren(stage,date,progress);
    if(result.status!=='Documents needed') output.append(next);
  } catch {output.textContent='Tracking is temporarily unavailable. Please try again later.';}
  finally {button.disabled=false;}
});
