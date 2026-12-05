'use strict';
const lessons = [];
function lesson(chapter,id,title,page,concept,example,make){lessons.push({chapter,id,title,page,concept,example,make});}
const n = value => Number(value).toLocaleString('ar-SA-u-nu-arab',{maximumFractionDigits:6});
const digits = s => String(s).replace(/[0-9]/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const escapeHTML = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const m = s => '<bdi class="math" dir="ltr">'+escapeHTML(digits(s))+'</bdi>';
const table = (headers,rows) => '<div class="table-wrap"><table><thead><tr>'+headers.map(c=>'<th scope="col">'+(typeof c==='number'?n(c):c)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(c=>'<td>'+(typeof c==='number'?n(c):c)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
