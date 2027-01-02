// Small chapter illustrations share the same outline and primary palette.
(function(G2) {
  'use strict';
  const ink='#203f3b',sun='#ffc753',green='#60ceab',blue='#84b7fc',rose='#ff9878';
  const rect=(x,y,w,h,r,color)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${color}"/>`;
  const face=(x,y)=>`<g transform="translate(${x} ${y})"><path d="M-11 -4v4M11 -4v4" stroke-width="3.6"/><path d="M-4 2q4 6 8 0" fill="none"/><path d="M-17 3h3M14 3h3" stroke="#dc6a55" stroke-width="3"/></g>`;
  const sparkle=(x,y,s)=>`<path transform="translate(${x} ${y}) scale(${s})" d="M0 -10Q1 -1 9 0Q1 1 0 10Q-1 1 -9 0Q-1 -1 0 -10Z" fill="${sun}"/>`;
  const abacus=rect(19,19,82,68,7,sun)+rect(26,26,68,54,2,'#fffdf3')+
    [36,53,70].map((y,k)=>`<path d="M26 ${y}h68"/>`+[0,1,2,3,4].map(i=>rect(28+i*11+(i>k?9:0),y-6,9,12,4,[rose,green,blue][k])).join('')).join('');
  const sign=(plus)=>plus?
    `<path fill="${green}" d="M49 15h21q6 0 6 6v15h17q7 0 7 7v21q0 7-7 7H76v15q0 6-6 6H49q-6 0-6-6V71H26q-7 0-7-7V43q0-7 7-7h17V21q0-6 6-6z"/>${face(59,53)}<path d="M50 30v-7h11" stroke="white" fill="none" stroke-width="4"/>`:
    rect(17,33,86,40,10,rose)+face(60,54)+'<path d="M25 46q0-6 6-6h9" stroke="white" stroke-width="4" fill="none"/><path d="M33 26l-5-8m14 8v-8m45 62 4 7m-13-7-1 7" fill="none"/>';
  const graph=[37,67,51].map((h,i)=>rect(21+27*i,86-h,22,h,5,[green,sun,blue][i])).join('')+
    '<path d="M14 86h94" stroke-width="4"/><path d="M28 57v6m27-36v6m27 10v6" stroke="white" stroke-width="4"/>';
  function cards(plus) {
    return [0,1].map(i=>`<g transform="translate(${15+i*39} ${i?24:14}) rotate(${i?10:-10} 23 30)">${rect(0,0,47,62,7,i?'#fffef6':plus?blue:green)}<text x="23" y="43" text-anchor="middle" fill="${ink}" font-family="Tahoma,Arial,sans-serif" stroke="none" font-size="38" font-weight="bold">${(plus?'٣٥':'٧٢')[i]}</text></g>`).join('')+
      `<circle cx="47" cy="78" r="18" fill="${plus?sun:rose}"/><path d="M39 78h16${plus?'m-8 -8v16':''}" stroke-width="4"/>`;
  }
  const drawings=[abacus,sign(true),sign(false),graph,cards(true),cards(false)];
  G2.art=id=>`<svg class="chapter-art" viewBox="0 0 120 108" aria-hidden="true" stroke="${ink}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">
    <ellipse cx="60" cy="96" rx="40" ry="4" stroke="none" fill="currentColor" opacity=".16"/>
    ${sparkle(106,16,.78)}${sparkle(10,75,.55)}
    <g transform="rotate(${[ -5,8,-9,-5,2,-4][id-1]} 60 53)">${drawings[id-1]}</g></svg>`;
  G2.icon=(key,size=22)=>{
    const paths={
      left:'M20 12H4m7-7-7 7 7 7',back:'M4 12h16m-7-7 7 7-7 7',
      mix:'M3 8l9-5 9 5-9 5zM3 12l9 5 9-5M3 16l9 5 9-5',
      link:'M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1',
      note:'M16 4H5a2 2 0 0 0-2 2v14h14a2 2 0 0 0 2-2v-6M10 14l1-4 8-8 3 3-8 8-4 1Z',
      down:'M6 9l6 6 6-6',check:'M4 12l5 5L20 6',
      bulb:'M9 18h6M10 21h4M9 15c0-3-4-3-4-7a7 7 0 1 1 14 0c0 4-4 4-4 7Z'
    };
    return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[key]}"/></svg>`;
  };
})(window.G2);
