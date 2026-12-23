(() => {
 const $=id=>document.getElementById(id), A=window.DERMAQ_AUTH;
 if(!$("adminNav")) return;
 let isAdmin=false, subjects=[], topics=[], csvRows=[];
 const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const msg=(t,ok=false)=>{const e=$("adminMessage");e.textContent=t;e.className=ok?"admin-success":"admin-error";};
 function toast(t){const e=$("toast");e.textContent=t;e.classList.add("show");setTimeout(()=>e.classList.remove("show"),2200)}
 async function checkAdmin(){
   const c=A?.client,u=A?.user;
   if(!c||!u){isAdmin=false;$("adminNav").hidden=true;return}
   const {data,error}=await c.from("profiles").select("role").eq("id",u.id).maybeSingle();
   isAdmin=!error&&data?.role==="admin";$("adminNav").hidden=!isAdmin;
   if(!isAdmin&&$("page-admin").classList.contains("active")){alert("This account does not have administrator access.");document.querySelector('[data-page="dashboard"]').click()}
 }
 async function loadLookups(){
   const c=A?.client;
   if(!c) throw new Error("Supabase is not connected. Please reload DERMAQ and sign in again.");
   $("adminSubject").innerHTML='<option value="">Loading subjects…</option>';
   $("adminTopic").innerHTML='<option value="">Loading topics…</option>';
   const sr=await c.from("subjects").select("id,name").order("name");
   if(sr.error) throw new Error(`Could not load subjects: ${sr.error.message}`);
   const tr=await c.from("topics").select("id,name,subject_id").order("name");
   if(tr.error) throw new Error(`Could not load topics: ${tr.error.message}`);
   subjects=sr.data||[]; topics=tr.data||[];
   if(!subjects.length){$("adminSubject").innerHTML='<option value="">No subjects found</option>';throw new Error("No subjects were returned by Supabase. Check the subjects table read policy.");}
   $("adminSubject").innerHTML='<option value="">Choose subject</option>'+subjects.map(x=>`<option value="${x.id}">${esc(x.name)}</option>`).join("");
   $("adminTopic").innerHTML='<option value="">Select a subject first</option>';
 }
 function fillTopics(){
   const rows=topics.filter(t=>t.subject_id===$("adminSubject").value);
   $("adminTopic").innerHTML='<option value="">Choose topic</option>'+rows.map(t=>`<option value="${t.id}">${esc(t.name)}</option>`).join("");
 }
 function addStem(stem="",answer="",explanation=""){
   const n=$("stemEditor").children.length+1, el=document.createElement("div");el.className="stem-row";
   el.innerHTML=`<div class="stem-top"><strong>Statement ${n}</strong><button type="button" class="remove-stem" aria-label="Remove statement">Remove</button></div><label>Statement<textarea class="stem-text" rows="2" required placeholder="Write one clear, independently assessable statement…">${esc(stem)}</textarea></label><div class="stem-bottom"><label>Correct answer<select class="stem-answer" required><option value="">Choose</option><option value="T">True</option><option value="F">False</option></select></label><label class="stem-explanation-label">Explanation<textarea class="stem-explanation" rows="3" required placeholder="Explain why this statement is true or false…">${esc(explanation)}</textarea></label></div>`;
   el.querySelector(".stem-answer").value=answer;
   el.querySelector(".remove-stem").addEventListener("click",()=>{el.remove();renumber()});
   $("stemEditor").appendChild(el);renumber();
 }
 function renumber(){[...$("stemEditor").children].forEach((e,i)=>e.querySelector(".stem-top strong").textContent=`Statement ${i+1}`)}
 function getStems(){
   return [...$("stemEditor").children].map(e=>({text:e.querySelector(".stem-text").value.trim(),answer:e.querySelector(".stem-answer").value,explanation:e.querySelector(".stem-explanation").value.trim()}));
 }
 async function refreshList(){
   const {data,error}=await A.client.from("questions").select("id,question_text,question_type,difficulty,status,created_at,topic_id").order("created_at",{ascending:false}).limit(200);
   if(error){$("adminQuestionList").textContent=error.message;return}
   $("adminQuestionCount").textContent=`${data.length} question groups`;
   $("adminQuestionList").innerHTML=data.length?data.map(q=>{const topic=topics.find(t=>t.id===q.topic_id);const subject=subjects.find(s=>s.id===topic?.subject_id);return `<div class="admin-question-row"><div><strong>${esc(q.question_text)}</strong><small>${esc(subject?.name||"Subject")} · True/False · ${esc(q.difficulty)}</small></div><span class="status-tag ${q.status==="published"?"published":"draft"}">${esc(q.status)}</span><button class="secondary small" data-edit="${q.id}">Edit</button></div>`}).join(""):'<p class="muted">No questions have been added yet.</p>';
 }
 function resetForm(){
   $("questionForm").reset();$("adminImagePreview").innerHTML="";$("editQuestionId").value="";$("stemEditor").innerHTML="";$("adminCommonExplanation").value="";for(let i=0;i<5;i++)addStem();$("adminFormTitle").textContent="Add a True/False question";$("saveQuestion").textContent="Save as draft";$("publishQuestion").textContent="Save and publish";$("cancelEdit").hidden=true;msg("");
 }
 async function uploadQuestionImage(questionId){
   const file=$("adminImageFile").files?.[0];
   if(!file)return $("adminImage").value.trim()||null;
   if(!["image/jpeg","image/png","image/webp","image/gif"].includes(file.type))throw new Error("Choose a JPG, PNG, WebP or GIF image.");
   if(file.size>8*1024*1024)throw new Error("Image must be 8 MB or smaller.");
   const ext=({"image/jpeg":"jpg","image/png":"png","image/webp":"webp","image/gif":"gif"})[file.type];
   const path=`${questionId}/${Date.now()}.${ext}`;
   const {error}=await A.client.storage.from("question-images").upload(path,file,{contentType:file.type,upsert:false});
   if(error)throw new Error(`Image upload failed: ${error.message}`);
   const {data}=A.client.storage.from("question-images").getPublicUrl(path);
   return data.publicUrl;
 }
 async function saveQuestion(status){
   if(!isAdmin)throw new Error("Administrator access required.");
   const id=$("editQuestionId").value, stems=getStems();
   if(!$("adminSubject").value||!$("adminTopic").value)throw new Error("Choose both a subject and topic.");
   if(stems.length<2)throw new Error("Add at least two True/False statements.");
   if(stems.some(s=>!s.text||!s.answer||!s.explanation))throw new Error("Complete every statement, answer and individual explanation.");
   const commonExplanation=$("adminCommonExplanation").value.trim();
   if(!commonExplanation)throw new Error("Add the common explanation for the whole question group.");
   const payload={topic_id:$("adminTopic").value,question_type:"TF",question_text:$("adminQuestionText").value.trim(),options:stems.map((s,i)=>({label:String(i+1),text:s.text})),difficulty:$("adminDifficulty").value.toLowerCase(),image_url:$("adminImage").value.trim()||null,status};
   if(!payload.question_text)throw new Error("Enter a question heading or lead-in.");
   let qid=id;
   if(id){const {error}=await A.client.from("questions").update(payload).eq("id",id);if(error)throw error}
   else {const {data,error}=await A.client.from("questions").insert(payload).select("id").single();if(error)throw error;qid=data.id}
   payload.image_url=await uploadQuestionImage(qid);
   const {error:imageUpdateError}=await A.client.from("questions").update({image_url:payload.image_url}).eq("id",qid);if(imageUpdateError)throw imageUpdateError;
   const key={question_id:qid,correct_indices:stems.map((s,i)=>s.answer==="T"?i:-1).filter(i=>i>=0),explanation:JSON.stringify(stems.map(s=>({answer:s.answer,explanation:s.explanation,commonExplanation}))),reference:$("adminReference").value.trim()||null};
   const {error}=await A.client.from("answer_keys").upsert(key,{onConflict:"question_id"});if(error)throw error;
   resetForm();await refreshList();toast(status==="published"?"Question group published":"Question group saved as draft");
 }
 async function editQuestion(id){
   const [{data:q,error},{data:k,error:ke}]=await Promise.all([A.client.from("questions").select("*").eq("id",id).single(),A.client.from("answer_keys").select("*").eq("question_id",id).single()]);
   if(error)throw error;if(ke)throw ke;
   const topic=topics.find(t=>t.id===q.topic_id);
   if(!topic) throw new Error("The topic for this question could not be found.");
   $("adminSubject").value=topic.subject_id;fillTopics();$("adminTopic").value=q.topic_id;
   $("editQuestionId").value=id;$("adminDifficulty").value=(q.difficulty||"moderate").replace(/^./,x=>x.toUpperCase());
   $("adminQuestionText").value=q.question_text;$("adminImage").value=q.image_url||"";$("adminImagePreview").innerHTML=q.image_url?`<img src="${esc(q.image_url)}" alt="Current question image">`:"";$("adminReference").value=k.reference||"";
   let details=[];try{details=JSON.parse(k.explanation||"[]")}catch{}
   $("adminCommonExplanation").value=details.find(d=>d.commonExplanation)?.commonExplanation||"";
   $("stemEditor").innerHTML="";
   (q.options||[]).forEach((o,i)=>{const d=details[i]||{};const isTrue=(k.correct_indices||[]).includes(i);addStem(typeof o==="string"?o:o.text,d.answer||(isTrue?"T":"F"),d.explanation||"")});
   $("adminFormTitle").textContent="Edit True/False question";$("saveQuestion").textContent="Update draft";$("publishQuestion").textContent="Update and publish";$("cancelEdit").hidden=false;
   document.querySelector(".admin-form-panel").scrollIntoView({behavior:"smooth"});
 }
 function parseCSV(text){
   const rows=[];let row=[],cell="",quoted=false;
   for(let i=0;i<text.length;i++){const ch=text[i],nx=text[i+1];if(ch==='"'&&quoted&&nx==='"'){cell+='"';i++}else if(ch==='"')quoted=!quoted;else if(ch===","&&!quoted){row.push(cell);cell=""}else if((ch==="\n"||ch==="\r")&&!quoted){if(ch==="\r"&&nx==="\n")i++;row.push(cell);if(row.some(x=>x.trim()))rows.push(row);row=[];cell=""}else cell+=ch}
   row.push(cell);if(row.some(x=>x.trim()))rows.push(row);
   const headers=rows.shift().map(x=>x.trim().toLowerCase());return rows.map(r=>Object.fromEntries(headers.map((h,i)=>[h,(r[i]||"").trim()])));
 }
 async function importCSV(){
   const errors=[];let count=0;
   try{await loadLookups()}catch(e){$("csvPreview").innerHTML=`<p class="admin-error">Could not refresh subjects/topics: ${esc(e.message||e)}</p>`;return}
   const norm=v=>String(v??"").replace(/^\uFEFF/,"").trim().toLocaleLowerCase();
   for(let i=0;i<csvRows.length;i++){
     const r=csvRows[i],sub=subjects.find(x=>norm(x.name)===norm(r.subject)),top=topics.find(x=>x.subject_id===sub?.id&&norm(x.name)===norm(r.topic));
     const statements=(r.statements||"").split("|").map(x=>x.trim()),answers=(r.answers||"").split("|").map(x=>x.trim().toUpperCase()),explanations=(r.explanations||"").split("|").map(x=>x.trim());
     const problems=[];
     if(!sub)problems.push(`subject not found: “${r.subject||"(blank)"}”`);
     else if(!top)problems.push(`topic “${r.topic||"(blank)"}” not found under “${sub.name}”`);
     if(!r.question)problems.push("question heading is blank");
     if(statements.length<2)problems.push(`only ${statements.length} statements found (minimum 2)`);
     if(answers.length!==statements.length)problems.push(`${statements.length} statements but ${answers.length} answers`);
     if(explanations.length!==statements.length)problems.push(`${statements.length} statements but ${explanations.length} explanations`);
     if(answers.some(x=>!["T","F","TRUE","FALSE"].includes(x)))problems.push("answers must be T, F, TRUE or FALSE");
     if(statements.some(x=>!x))problems.push("one or more statements are blank");
     if(explanations.some(x=>!x))problems.push("one or more explanations are blank");
     if(problems.length){errors.push(`CSV row ${i+2}: ${problems.join("; ")}.`);continue}
     const payload={topic_id:top.id,question_type:"TF",question_text:r.question,options:statements.map((text,j)=>({label:String(j+1),text})),difficulty:(r.difficulty||"moderate").toLowerCase(),image_url:r.image_url||null,status:(r.status||"draft").toLowerCase()==="published"?"published":"draft"};
     const {data,error}=await A.client.from("questions").insert(payload).select("id").single();if(error){errors.push(`CSV row ${i+2}: question save failed — ${error.message}`);continue}
     const correct=answers.map((x,j)=>["T","TRUE"].includes(x)?j:-1).filter(x=>x>=0);
     const explanation=JSON.stringify(answers.map((a,j)=>({answer:["T","TRUE"].includes(a)?"T":"F",explanation:explanations[j]})));
     const {error:ke}=await A.client.from("answer_keys").insert({question_id:data.id,correct_indices:correct,explanation,reference:r.reference||null});
     if(ke){errors.push(`CSV row ${i+2}: question saved (${data.id}) but answer key save failed — ${ke.message}`)}else count++;
   }
   $("csvPreview").innerHTML=`<p class="${errors.length?"admin-error":"admin-success"}">Imported ${count} question groups.${errors.length?"<br>"+errors.map(esc).join("<br>"):""}</p>`;csvRows=[];await refreshList();
 }
 $("adminSubject").addEventListener("change",fillTopics);$("addStem").addEventListener("click",()=>addStem());
 $("adminImageFile").addEventListener("change",e=>{const f=e.target.files?.[0];if(!f){$("adminImagePreview").innerHTML="";return}if(f.size>8*1024*1024){msg("Image must be 8 MB or smaller.");e.target.value="";return}const url=URL.createObjectURL(f);$("adminImagePreview").innerHTML=`<img src="${url}" alt="Selected question image">`});
 $("questionForm").addEventListener("submit",async e=>{e.preventDefault();try{msg("Saving…",true);await saveQuestion("draft")}catch(err){msg(err.message)}});
 $("publishQuestion").addEventListener("click",async()=>{try{msg("Publishing…",true);await saveQuestion("published")}catch(err){msg(err.message)}});
 $("cancelEdit").addEventListener("click",resetForm);$("refreshAdmin").addEventListener("click",refreshList);
 $("adminQuestionList").addEventListener("click",async e=>{const b=e.target.closest("[data-edit]");if(b)try{await editQuestion(b.dataset.edit)}catch(err){toast(err.message)}});
 $("csvUpload").addEventListener("change",async e=>{const f=e.target.files[0];if(!f)return;csvRows=parseCSV(await f.text());$("csvPreview").innerHTML=`<p>${csvRows.length} rows ready.</p><button class="primary" id="confirmCSV">Import ${csvRows.length} question groups</button>`;$("confirmCSV").addEventListener("click",importCSV)});
 document.querySelector('[data-page="admin"]').addEventListener("click",async()=>{if(!isAdmin)return;try{await loadLookups();await refreshList()}catch(e){$("adminSubject").innerHTML=`<option value="">${esc(e.message)}</option>`;$("adminTopic").innerHTML='<option value="">Topics unavailable</option>';msg(e.message);toast(e.message)}});
 window.addEventListener("dermaq-auth-updated",checkAdmin);window.addEventListener("load",()=>setTimeout(checkAdmin,500));resetForm();
})();