import React, {useState, useEffect, useRef} from 'react'

const initialData = {
  header:{name:'RAHUL SHARMA', roll:'MBA/0042/27', instLine1:'Indian Institute of Management Calcutta', instLine2:'PLACEMENT OFFICE'},
  tags:['PPO @ CONSULTING CO.','QUANT 99.5%ILE','CULTURAL SECRETARY'],
  academic:[
    {degree:'MBA (PGP)', institute:'IIM Calcutta', score:'8.7/10 CGPA', year:'2027'},
    {degree:'Class XII (Science)', institute:"St. Xavier's School", score:'95%', year:'2019'},
    {degree:'Class X', institute:"St. Xavier's School", score:'96%', year:'2017'}
  ],
  distinctions:[
    {bucket:'Competitive Exams',points:['CAT 99.5%ile, AIR 45','JEE Main AIR 1200','National Olympiad finalist'],year:['2020','2016','2015']},
    {bucket:'Awards & Honors',points:['Top 5 case competition winner','Best Delegate Model UN','Scholarship 2.9L+ award'],year:['2023','2022','2021']},
    {bucket:'Leadership',points:['Student body president','Led CSR initiative across 5 villages','Organised annual fest: 10k attendees'],year:['2022','2021','2020']}
  ],
  ftExp:{totalMonths:'34 Months',company:{name:'Alpha Analytics Pvt Ltd',role:'Senior Analyst',range:'Jul 2020 - Present'},buckets:[
    {bucket:'Stakeholder Engagement',points:['Owned client relationships for 3 accounts','Presented monthly KPIs to CXOs','Managed cross-functional teams of 8']},
    {bucket:'Operational Excellence',points:['Reduced process time by 22%','Standardised SOPs across 4 teams','Implemented audit controls']},
    {bucket:'Reliability & Cost Optimisation',points:['Cut infrastructure costs by 18%','SLAs improved to 99.9% uptime','Negotiated vendor contracts saving 2.2L+']},
    {bucket:'Automation & Performance',points:['Built ETL reducing latency by 60%','Automated reports saving 50+ hours/month','Deployed monitoring dashboards']}
  ]},
  internExp:{company:{name:'Beta Labs',role:'Product Intern',range:'May 2019 - Jul 2019'},buckets:[{bucket:'Go-to-Market & User Growth',points:['Launched referral program increasing users by 12%','Led A/B tests for onboarding flows','Managed influencer campaigns']}]},
  por:{buckets:[{bucket:'Cultural Secretary',points:['Coordinated 30 events','Managed budget of 3L+','Built volunteer team of 50'],year:['2022','2021','2020']}]},
  extra:{buckets:[{bucket:'Campus Contributions',points:['Mentored 20 juniors','Started peer tutoring program','Organised career workshops'],year:['2023','2022','2021']},{bucket:'Intellectual & Cultural Interests',points:['Creative writing: published 5 articles','Classical music (violin)','Photography exhibitions: 2 solo shows'],year:['2022','2021','2020']}]},
  footer:{email:'rahul.sharma@example.com',inst:'Indian Institute of Management Calcutta'}
}

export default function App(){
  const [resumeData, setResumeData] = useState(initialData)
  const [lastSaved, setLastSaved] = useState(new Date())
  const toolbarRef = useRef(null)

  useEffect(()=>{
    const onSel = ()=>{
      const sel = document.getSelection();
      if(!sel || sel.isCollapsed) { if(toolbarRef.current) toolbarRef.current.style.display='none'; return }
      const node = sel.anchorNode && sel.anchorNode.parentElement
      if(node && node.classList && node.classList.contains('editable')){
        const rect = sel.getRangeAt(0).getBoundingClientRect();
        if(toolbarRef.current){
          toolbarRef.current.style.top = (rect.top - 40 + window.scrollY) + 'px'
          toolbarRef.current.style.left = (rect.left + window.scrollX) + 'px'
          toolbarRef.current.style.display='block'
        }
      } else if(toolbarRef.current) toolbarRef.current.style.display='none'
    }
    document.addEventListener('selectionchange',onSel)
    return ()=>document.removeEventListener('selectionchange',onSel)
  },[])

  function updateLastSaved(){ setLastSaved(new Date()) }

  function saveField(path, value){
    // path: array of keys/indexes to update
    setResumeData(prev=>{
      const copy = JSON.parse(JSON.stringify(prev))
      let cur = copy
      for(let i=0;i<path.length-1;i++) cur = cur[path[i]]
      cur[path[path.length-1]] = value
      return copy
    })
    updateLastSaved()
  }

  function onEditableBlur(e){
    const el = e.target
    const text = el.innerHTML.replace(/^•\s*/,'').trim()
    const ds = el.dataset
    if(ds.section==='header') saveField(['header', ds.field], text)
    else if(ds.section==='tags'){
      const idx = parseInt(ds.index,10); saveField(['tags', idx], text)
    } else if(ds.section==='academic'){
      const r = parseInt(ds.row,10); saveField(['academic', r, ds.col], text)
    } else if(ds.section==='distinctions'){
      const b = parseInt(ds.bucket,10); const r = parseInt(ds.row,10)
      if(ds.col==='year') saveField(['distinctions',b,'year',r], text)
      else saveField(['distinctions',b,'points',r], text.replace(/^•\s*/,''))
    } else if(ds.section==='ftExp'){
      if(ds.field==='totalMonths') saveField(['ftExp','totalMonths'], text)
      else if(ds.child==='company') saveField(['ftExp','company', ds.key], text)
      else { const b=parseInt(ds.bucket,10); const r=parseInt(ds.row,10); saveField(['ftExp','buckets',b,'points',r], text.replace(/^•\s*/,'')) }
    } else if(ds.section==='internExp'){
      if(ds.child==='company') saveField(['internExp','company', ds.key], text)
      else { const b=parseInt(ds.bucket,10); const r=parseInt(ds.row,10); saveField(['internExp','buckets',b,'points',r], text.replace(/^•\s*/,'')) }
    } else if(ds.section==='por'){
      const b=parseInt(ds.bucket,10); const r=parseInt(ds.row,10)
      if(ds.col==='year') saveField(['por','buckets',b,'year',r], text)
      else saveField(['por','buckets',b,'points',r], text.replace(/^•\s*/,''))
    } else if(ds.section==='extra'){
      const b=parseInt(ds.bucket,10); const r=parseInt(ds.row,10)
      if(ds.col==='year') saveField(['extra','buckets',b,'year',r], text)
      else saveField(['extra','buckets',b,'points',r], text.replace(/^•\s*/,''))
    } else if(ds.section==='footer') saveField(['footer', ds.field], text)
  }

  function addRow(section,bucket,row){
    setResumeData(prev=>{
      const copy = JSON.parse(JSON.stringify(prev))
      const target = getBucketRef(copy,section,bucket)
      if(!target) return prev
      if(target.points.length>=5) return prev
      target.points.splice(row+1,0,'')
      if(target.year) target.year.splice(row+1,0,'')
      return copy
    })
    updateLastSaved()
  }
  function removeRow(section,bucket,row){
    setResumeData(prev=>{
      const copy = JSON.parse(JSON.stringify(prev))
      const target = getBucketRef(copy,section,bucket)
      if(!target) return prev
      if(target.points.length<=1) return prev
      target.points.splice(row,1)
      if(target.year) target.year.splice(row,1)
      return copy
    })
    updateLastSaved()
  }
  function addBucket(section){
    setResumeData(prev=>{
      const copy = JSON.parse(JSON.stringify(prev))
      const arr = getSectionBuckets(copy,section)
      if(!arr) return prev
      arr.push(section==='distinctions' || section==='por' || section==='extra' ? {bucket:'New Bucket', points:['','',''], year:['','','']} : {bucket:'New Bucket', points:['','','']})
      return copy
    })
    updateLastSaved()
  }
  function removeBucket(section,bucket){
    setResumeData(prev=>{
      const copy = JSON.parse(JSON.stringify(prev))
      const arr = getSectionBuckets(copy,section)
      if(!arr || arr.length<=1) return prev
      arr.splice(bucket,1)
      return copy
    })
    updateLastSaved()
  }

  function getBucketRef(obj,section,bucket){
    if(section==='distinctions') return obj.distinctions[bucket]
    if(section==='ftExp') return obj.ftExp.buckets[bucket]
    if(section==='internExp') return obj.internExp.buckets[bucket]
    if(section==='por') return obj.por.buckets[bucket]
    if(section==='extra') return obj.extra.buckets[bucket]
    return null
  }
  function getSectionBuckets(obj,section){
    if(section==='distinctions') return obj.distinctions
    if(section==='ftExp') return obj.ftExp.buckets
    if(section==='internExp') return obj.internExp.buckets
    if(section==='por') return obj.por.buckets
    if(section==='extra') return obj.extra.buckets
    return null
  }

  function boldSelection(){
    try{ document.execCommand('bold') }catch(e){}
    if(toolbarRef.current) toolbarRef.current.style.display='none'
  }
  function exportPDF(){ window.print() }

  // Small helper to render buckets
  function renderBuckets(section, hasYear){
    const data = getSectionBuckets(resumeData,section)
    return (
      <div>
        <table className="bucket-table">
          <tbody>
            {data.map((bucket,i)=>{
              const rows = Math.max(1,bucket.points.length)
              return (
                <React.Fragment key={i}>
                  {Array.from({length:rows}).map((_,r)=>{
                    return (
                      <tr key={r}>
                        {r===0 && (
                          <td className="bucket-name" rowSpan={rows}>
                            <div>
                              <span className="editable" contentEditable suppressContentEditableWarning data-section={section} data-bucket={i} data-row={0} onBlur={onEditableBlur}>{bucket.bucket}</span>
                              <div style={{marginTop:6}}>
                                <button className="control-btn remove-btn" onClick={()=>removeBucket(section,i)}>× Remove Bucket</button>
                              </div>
                            </div>
                          </td>
                        )}
                        <td className="points-cell"><span className="editable" contentEditable suppressContentEditableWarning data-section={section} data-bucket={i} data-row={r} onBlur={onEditableBlur}>• {bucket.points[r]||''}</span></td>
                        {hasYear && <td className="year-col"><span className="editable" contentEditable suppressContentEditableWarning data-section={section} data-bucket={i} data-row={r} data-col="year" onBlur={onEditableBlur}>{(bucket.year && bucket.year[r])||''}</span></td>}
                        <td style={{width:1,whiteSpace:'nowrap'}}>
                          <span className="controls"><button className="control-btn" onClick={()=>addRow(section,i,r)}>[+]</button><button className="control-btn remove-btn" onClick={()=>removeRow(section,i,r)}>×</button></span>
                        </td>
                      </tr>
                    )
                  })}
                </React.Fragment>
              )
            })}
          </tbody>
        </table>
        <div className="add-bucket" onClick={()=>addBucket(section)}>+ Add Bucket</div>
      </div>
    )
  }

  return (
    <div>
      <button className="export-btn" onClick={exportPDF}>Export PDF</button>
      <div className="page-wrap">
        <div className="card">
          <table className="header-table">
            <tbody>
              <tr>
                <td style={{width:120}}>&nbsp;</td>
                <td style={{textAlign:'center'}}><div className="inst-small"><span className="editable" contentEditable suppressContentEditableWarning data-section="header" data-field="instLine1" onBlur={onEditableBlur}>{resumeData.header.instLine1}</span><br/><span className="editable" contentEditable suppressContentEditableWarning data-section="header" data-field="instLine2" onBlur={onEditableBlur}>{resumeData.header.instLine2}</span></div></td>
                <td style={{width:220,textAlign:'right'}}><div className="name-block"><span className="editable" contentEditable suppressContentEditableWarning data-section="header" data-field="name" onBlur={onEditableBlur}>{resumeData.header.name}</span></div><div className="roll-block"><span className="editable" contentEditable suppressContentEditableWarning data-section="header" data-field="roll" onBlur={onEditableBlur}>{resumeData.header.roll}</span></div></td>
              </tr>
            </tbody>
          </table>
          <div className="hr-dark" />

          <table className="tag-table"><tbody><tr>{resumeData.tags.map((t,i)=>(<td key={i}><span className="editable" contentEditable suppressContentEditableWarning data-section="tags" data-index={i} onBlur={onEditableBlur}>{t}</span></td>))}</tr></tbody></table>

          <table className="section-header"><tbody><tr className="section-header"><td>Academic Profile</td></tr></tbody></table>
          <table className="academic">
            <thead><tr className="section-subhead"><th>Degree/Exam</th><th>Board/Institute</th><th>%/CGPA</th><th>Year</th></tr></thead>
            <tbody>{resumeData.academic.map((r,i)=> (
              <tr key={i} className={i%2===0?'row-odd':'row-even'}>
                <td><span className="editable" contentEditable suppressContentEditableWarning data-section="academic" data-row={i} data-col="degree" onBlur={onEditableBlur}>{r.degree}</span></td>
                <td><span className="editable" contentEditable suppressContentEditableWarning data-section="academic" data-row={i} data-col="institute" onBlur={onEditableBlur}>{r.institute}</span></td>
                <td><span className="editable" contentEditable suppressContentEditableWarning data-section="academic" data-row={i} data-col="score" onBlur={onEditableBlur}>{r.score}</span></td>
                <td><span className="editable" contentEditable suppressContentEditableWarning data-section="academic" data-row={i} data-col="year" onBlur={onEditableBlur}>{r.year}</span></td>
              </tr>
            ))}</tbody>
          </table>

          <table className="section-header"><tbody><tr className="section-header"><td>Academic Distinctions & Co-Curricular Achievements</td></tr></tbody></table>
          {renderBuckets('distinctions', true)}

          <table className="section-header"><tbody><tr className="section-header"><td>INDUSTRY EXPERIENCE (FULL TIME) <span style={{float:'right'}}><span className="editable" contentEditable suppressContentEditableWarning data-section="ftExp" data-field="totalMonths" onBlur={onEditableBlur}>{resumeData.ftExp.totalMonths}</span></span></td></tr></tbody></table>
          <table className="section-subhead"><tbody><tr className="section-subhead"><td><span className="editable" contentEditable suppressContentEditableWarning data-section="ftExp" data-child="company" data-key="name" onBlur={onEditableBlur}>{resumeData.ftExp.company.name}</span></td><td><span className="editable" contentEditable suppressContentEditableWarning data-section="ftExp" data-child="company" data-key="role" onBlur={onEditableBlur}>{resumeData.ftExp.company.role}</span></td><td><span className="editable" contentEditable suppressContentEditableWarning data-section="ftExp" data-child="company" data-key="range" onBlur={onEditableBlur}>{resumeData.ftExp.company.range}</span></td></tr></tbody></table>
          {renderBuckets('ftExp', false)}

          <table className="section-header"><tbody><tr className="section-header"><td>Industry Experience (Intern)</td></tr></tbody></table>
          <table className="section-subhead"><tbody><tr className="section-subhead"><td><span className="editable" contentEditable suppressContentEditableWarning data-section="internExp" data-child="company" data-key="name" onBlur={onEditableBlur}>{resumeData.internExp.company.name}</span></td><td><span className="editable" contentEditable suppressContentEditableWarning data-section="internExp" data-child="company" data-key="role" onBlur={onEditableBlur}>{resumeData.internExp.company.role}</span></td><td><span className="editable" contentEditable suppressContentEditableWarning data-section="internExp" data-child="company" data-key="range" onBlur={onEditableBlur}>{resumeData.internExp.company.range}</span></td></tr></tbody></table>
          {renderBuckets('internExp', false)}

          <table className="section-header"><tbody><tr className="section-header"><td>Position Of Responsibility</td></tr></tbody></table>
          {renderBuckets('por', true)}

          <table className="section-header"><tbody><tr className="section-header"><td>Extra-Curricular Achievements</td></tr></tbody></table>
          {renderBuckets('extra', true)}

          <table style={{marginTop:8}}><tbody><tr><td style={{textAlign:'center'}} colSpan={3}><a className="footer-email editable" contentEditable suppressContentEditableWarning data-section="footer" data-field="email" onBlur={onEditableBlur}>{resumeData.footer.email}</a> &nbsp;|&nbsp; <span className="editable" contentEditable suppressContentEditableWarning data-section="footer" data-field="inst" onBlur={onEditableBlur}>{resumeData.footer.inst}</span></td></tr></tbody></table>

          <div className="last-saved">Last saved: {lastSaved.toLocaleString()}</div>
        </div>
      </div>

      <div ref={toolbarRef} className="bold-toolbar" style={{display:'none'}}><button onClick={boldSelection}>B</button></div>
    </div>
  )
}
