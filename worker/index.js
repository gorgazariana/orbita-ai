function api(){
 const names=['arXiv','Crossref','Europe PMC','OpenAlex','Federal Register · США','GOV.UK','СМИ · чипы и ИИ','СМИ · наука и биотех','Китай и Тайвань','Япония и Южная Корея','ЕС и Нидерланды','Индия и Израиль','ОАЭ и Саудовская Аравия','Россия','Энергия и производство','Исследования ИИ','Проверки и опровержения','Регуляторы · Европа','Регуляторы · Азия']
 const scientific=i=>i<=3||i===15||i===16
 const regional=['China Taiwan semiconductor chip restrictions','Japan Korea semiconductor investment','EU AI regulation funding','India Israel AI investment','UAE Saudi AI investment','Russia artificial intelligence investment']
 const geo=[/china|chinese|taiwan|tsmc|huawei|beijing|taipei|smic/i,/japan|tokyo|korea|samsung|hynix|seoul|rapidus/i,/\beu\b|europe|dutch|netherlands|asml|brussels/i,/india|delhi|israel|tel aviv/i,/emirates|\buae\b|abu dhabi|saudi|riyadh|dubai/i,/russia|moscow|kremlin/i]
 const terms='(semiconductor OR chips OR biotech OR "artificial intelligence" OR "AI research" OR "AI infrastructure" OR robotics OR "quantum computing")'
 const action='(government OR investment OR regulation OR export OR funding OR budget OR sanctions OR subsidies OR legislation OR restrictions OR grants)'
 const feeds=q=>makeURL('https://news.google.com/rss/search',{q:q+' when:30d',hl:'en-US',gl:'US',ceid:'US:en'})
 const makeURL=(b,o)=>b+'?'+new URLSearchParams(o)
 const date=v=>new Date(v).toISOString().slice(0,10)
 function url(i){
 const end=date(Date.now()),start=date(Date.now()-30*86400000)
 const make=(base,params)=>base+'?'+new URLSearchParams(params)
 if(i>=8&&i<14)return feeds(regional[i-8])
 if(i===14)return feeds('(\"data centers\" OR \"power grid\" OR \"chip production\" OR \"advanced packaging\") '+action)
 if(i===15)return make('https://api.openalex.org/works',{search:'("self-improvement" OR "autonomous research" OR "AI agents" OR "neural architecture search" OR "multi-agent" OR "continual learning" OR "model compression") AND ("language model" OR "AI" OR "neural network")',filter:'from_publication_date:'+start+',to_publication_date:'+end+',is_retracted:false','per-page':60,select:'id,doi,title,publication_date,primary_location,cited_by_count,abstract_inverted_index,type'})
 if(i===16)return make('https://www.ebi.ac.uk/europepmc/webservices/rest/search',{query:'(TITLE:"artificial intelligence" OR TITLE:"machine learning" OR TITLE:"deep learning") AND (TITLE_ABS:"failed to outperform" OR TITLE_ABS:"did not outperform" OR TITLE_ABS:"failed to replicate" OR TITLE:"replication" OR TITLE:"independent validation" OR TITLE:"retraction") AND FIRST_PDATE:['+start+' TO '+end+']',format:'json',resultType:'core',pageSize:45})
 if(i===17)return feeds('(site:europa.eu OR site:government.nl OR site:gov.il) '+terms)
 if(i===18)return feeds('(site:gov.cn OR site:gov.in OR site:go.jp OR site:go.kr OR site:gov.tw OR site:gov.ae OR site:gov.sa OR site:government.ru) '+terms)
 if(i===0)return make('https://export.arxiv.org/api/query',{search_query:'cat:cs.AI OR cat:cs.LG OR cat:cs.RO OR cat:cs.AR',sortBy:'submittedDate',sortOrder:'descending',max_results:55})
 if(i===1)return make('https://api.crossref.org/works',{'query.title':'artificial intelligence machine learning scientific discovery semiconductor',filter:'from-pub-date:'+start+',until-pub-date:'+end,rows:25,select:'title,DOI,abstract,published,published-online,type,container-title,publisher,is-referenced-by-count'})
 if(i===2)return make('https://www.ebi.ac.uk/europepmc/webservices/rest/search',{query:'(TITLE_ABS:"deep learning" OR TITLE_ABS:"artificial intelligence") AND (TITLE_ABS:genomics OR TITLE_ABS:protein OR TITLE_ABS:"drug discovery" OR TITLE_ABS:"external validation") AND FIRST_PDATE:['+start+' TO '+end+'] sort_date:y',format:'json',resultType:'core',pageSize:25})
 if(i===3)return make('https://api.openalex.org/works',{search:'"machine learning" AND (robotics OR materials OR physics OR semiconductor OR mathematics)',filter:'from_publication_date:'+start+',to_publication_date:'+end+',is_retracted:false',sort:'publication_date:desc','per-page':55,select:'id,doi,title,publication_date,primary_location,cited_by_count,abstract_inverted_index,type'})
 if(i===4)return make('https://www.federalregister.gov/api/v1/documents.json',{'conditions[term]':'semiconductor','conditions[publication_date][gte]':start,order:'newest',per_page:50})
 if(i===5)return make('https://www.gov.uk/api/search.json',{q:'science research technology',count:100,fields:'title,description,link,public_timestamp,format',filter_public_timestamp:'from:'+start})
 return make('https://news.google.com/rss/search',{q:(i===6?'(semiconductors OR "AI chips" OR "quantum computing") (sanctions OR "export controls" OR subsidies OR legislation OR government)':'(biotech OR "research funding" OR "science funding" OR "AI regulation") (government OR budget OR legislation OR parliament OR commission)')+' when:30d',hl:'en-US',gl:'US',ceid:'US:en'})
 }
 function clean(v){return String(v||'').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g,'$1').replace(/<[^>]*>/g,' ').replace(/&(amp|lt|gt|quot|apos|#39|nbsp);/g,(_,k)=>({amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",'#39':"'",nbsp:' '})[k]).replace(/\s+/g,' ').trim()}
 function parse(i,s){
 let rows=[]
 function push(t,a,d,link,source,kind,refs,doi){
 const title=clean(t).slice(0,400),abstract=clean(a).slice(0,3600)
 if(!title||!d||!Number.isFinite(Date.parse(d))||!/^https?:\/\//i.test(link))return
 const day=date(d);if(day>date(Date.now())||day<date(Date.now()-30*86400000))return
 rows.push({title,abstract,day,link:link.replace(/^http:/,'https:'),source:clean(source||names[i]).slice(0,90),kind,refs:refs??null,doi:doi?.replace(/^https?:\/\/doi.org\//,'').toLowerCase(),i,policy:!scientific(i)})
 }
 if(i===0||i>=6&&!scientific(i)){
 let news=i>=6,tag=news?'item':'entry'
 if(!s.includes(news?'<rss':'<feed'))throw Error('xml')
 for(let item of s.split(new RegExp('<'+tag+'(?:\\s[^>]*)?>')).slice(1)){
 item=item.split('</'+tag+'>')[0]
 const part=k=>clean(item.split('<'+k)[1]?.split('</'+k+'>')[0].replace(/^[^>]*>/,''))
 if(news){
 let src=part('source'),host=(item.match(/<source[^>]*url="https?:\/\/([^/"?]+)/i)||[])[1]||''
 let official=/(^|\.)(europa\.eu|government\.nl|gov\.(il|tw|in|cn|ae|sa)|go\.(kr|jp)|government\.ru)$/i.test(host)
 if(i>=8&&i<14&&!geo[i-8].test(part('title')+' '+src))continue
 push(part('title').replace(' - '+src,''),'',part('pubDate'),part('link'),src,official?'Пресс-релиз':'СМИ')
 }
 else push(part('title'),part('summary'),part('published'),part('id'),'arXiv','Препринт',null,part('arxiv:doi')||null)
 }
 }else{
 const data=JSON.parse(s)
 if(i===1)for(let r of data.message.items){
 const d=(r['published-online']||r.published||r.issued)?.['date-parts']?.[0];if(d?.length!==3)continue
 if(!['journal-article','proceedings-article','posted-content'].includes(r.type)||r['update-to']?.length)continue
 push(r.title?.[0],r.abstract,d.map(v=>String(v).padStart(2,'0')).join('-'),'https://doi.org/'+r.DOI,r['container-title']?.[0]||r.publisher,r.type==='posted-content'?'Препринт':r.type==='journal-article'?'Журнал':'Конференция',r['is-referenced-by-count'],r.DOI)}
 if(i===2||i===16)for(let r of data.resultList.result)push(r.title,r.abstractText,r.firstPublicationDate,r.doi?'https://doi.org/'+r.doi:'https://europepmc.org/article/'+r.source+'/'+r.id,r.journalInfo?.journal?.title,r.source==='PPR'?'Препринт':'Публикация',r.citedByCount,r.doi)
 if(i===3||i===15)for(let r of data.results){
 let words=[];for(let [word,positions] of Object.entries(r.abstract_inverted_index||{}))for(let p of positions)if(p<950)words[p]=word
 push(r.title,words.join(' '),r.publication_date,r.doi||r.id,r.primary_location?.source?.display_name,r.type==='preprint'||r.primary_location?.source?.type==='repository'?'Препринт':'Публикация',r.cited_by_count,r.doi)}
 if(i===4&&data.count===0)return [];if(i===4)for(let r of data.results)push(r.title,r.abstract,r.publication_date,r.html_url,r.agencies?.[0]?.name,({'Proposed Rule':'Проект','Rule':'Правило','Notice':'Уведомление'})[r.type]||'Документ')
 if(i===5)for(let r of data.results)if(r.link?.startsWith('/'))push(r.title,r.description,r.public_timestamp,'https://www.gov.uk'+r.link,'GOV.UK',r.format?.includes('consultation')?'Обсуждение':'Сообщение')
 }
 return rows.slice(0,100)
 }
 async function load(i,browser=false){
 async function request(address,adapter=i){
 const resp=await fetch(address,{signal:AbortSignal.timeout(adapter===1&&i!==1?22000:i===3||i===15?10000:i===2||i===16?28000:18000),credentials:'omit',headers:browser?{}:{'User-Agent':'ScienceRadar/1.0 (research literature discovery)' }})
 if(!resp.ok)throw Error('HTTP '+resp.status)
 return parse(adapter,await resp.text())
 }
 if(i===3||i===15){
  try{return await request(url(i))}
  catch{
   const backup=new URL(url(1))
   backup.searchParams.set('query.title',i===15?'AI agents language models automated machine learning self-improvement':'machine learning robotics semiconductors physics materials')
   backup.searchParams.set('rows','35')
   const rows=await request(backup.toString(),1)
   if(!rows.length)throw Error('Нет резервных записей')
   return rows.map(r=>({...r,i,backup:true}))
  }
 }
 if(i!==4)return request(url(i))
 const answers=await Promise.all(['semiconductor','biotechnology','"artificial intelligence"'].map(term=>{
 const u=new URL(url(i));u.searchParams.set('conditions[term]',term);return request(u.toString())
 }))
 return Array.from(new Map(answers.flat().map(row=>[row.link,row])).values())
 }
 return {names,url,parse,load,scientific}
}
const samples=[
['AlphaGenome предсказывает, как изменения ДНК влияют на работу генов','Модель обрабатывает до миллиона пар оснований за раз. В 25 из 26 тестов на предсказание эффектов вариантов ДНК она сравнялась с лучшими моделями или обошла их. Это может помочь при выборе гипотез для лабораторной проверки.','2026-01-28','Nature','Журнал','https://www.nature.com/articles/s41586-025-10014-0',1,'compared across 26 benchmarks outperform prediction genomic variants 25 of 26'],
['AlphaEvolve улучшил нижние границы для девяти чисел Рамсея','Агент генерировал алгоритмы поиска комбинаторных конструкций. Для R(4, 16) нижняя граница выросла со 170 до 174. Авторы сопоставили метод с известными решениями.','2026-03-10','arXiv','Препринт','https://arxiv.org/abs/2603.09172',2,'improved lower bounds combinatorial constructions compared nine tasks'],
['Робот Apollo 2 освоил сортировку деталей на производственной линии','В пилотном испытании на линии Mercedes-Benz разработчики Gemini Robotics сообщили об успехе в 96% попыток взять и упаковать деталь. Результат относится к этому испытанию.','2026-11-10','Google DeepMind','Отчёт компании','https://deepmind.google/blog/gemini-robotics-2-5-accelerates-real-world-physical-intelligence/',3,'real-world test 96% robotic production line pilot'],
['SparksMatter ищет материалы с заданными свойствами','Несколько ИИ-агентов предложили кандидатов для трёх классов материалов. При слепом сравнении с другими моделями система получила более высокие оценки за новизну. Синтез материалов требует отдельной проверки.','2026-07-08','npj Computational Materials','Журнал','https://www.nature.com/articles/s41524-026-02205-8',4,'blinded evaluation outperforms comparison across three materials design tasks simulation'],
['Qwen3-Coder-Next активирует только часть модели при генерации кода','По данным авторов, при работе используются 3 из 80 миллиардов параметров. Открытые веса позволяют исследовать подход к снижению вычислительных затрат.','2026-02-28','arXiv','Препринт','https://arxiv.org/abs/2603.00729',0,'open-weight code generation 3 billion parameters benchmark'],
['США пересмотрели правила экспорта ускорителей H200 и MI325X в Китай','В январе ведомство BIS объявило об индивидуальном рассмотрении заявок при соблюдении условий безопасности. Возможный эффект — изменение доступности вычислений для исследовательских центров.','2026-01-13','BIS · США','Правило','https://www.bis.gov/press-release/department-commerce-revises-license-review-policy-semiconductors-exported-china',5,'export license requirements semiconductors United States China rule',true],
['Великобритания объявила о поддержке квантовых технологий','Правительство представило пакет до 2 млрд фунтов на исследования, кадры и закупки. Объявленный предел финансирования не равен фактическим расходам.','2026-03-17','GOV.UK','Сообщение','https://www.gov.uk/government/news/uks-quantum-leap-tohelp-beat-diseasedeliver-high-paid-jobs-and-strengthen-national-security-as-first-country-in-the-world-to-roll-out-quantum',4,'UK government funding research £2 billion quantum',true],
['Еврокомиссия предложила закон о биотехнологиях','Инициатива включает поддержку биопроизводства и упрощение процедур клинических исследований. В карточке отражена стадия предложения на дату публикации.','2025-12-16','Еврокомиссия','Проект','https://commission.europa.eu/news-and-media/news/commission-proposes-new-measures-improve-health-and-healthcare-sector-2025-12-16_en',1,'European Union proposal regulation biotechnology clinical trials',true]
].map(([title,abstract,day,source,kind,link,area,tags,policy=false])=>({title,abstract,day,source,kind,link,area,tags,policy,sample:true}))
function engine(){
 const invalid=/did not (significantly )?(improve|outperform|surpass|generaliz|replicate)|does not (significantly )?(improve|outperform|surpass)|fail(ed|s)? to (improve|outperform|replicate|reproduce)|no (statistically )?(significant )?(difference|improvement|benefit|gain|superiority|advantage)|not superior|not significantly better|no external validation|not externally validated|without external validation|external validation (is|was) (not|lacking)|не (удалось|превзош|подтверд|показал)|не проводил|не выявлен/i
 function topicFor(r,s,area){
  const choices=[
   [0,/self.improv|architecture search|automl|ai (r&d|researcher)|self.evol|automated machine learning|alphaevolve|synthetic training|self.training|recursive learning/i],
   [1,/self.driving lab|autonomous (discovery|research|lab|science)|ai scientist|robotic lab|automated discovery|scientific discovery/i],
   [11,/energy.efficien|low.power|model compression|quantiz|distillat|efficien(t|cy of) inference|inference cost|data cent(er|re)|electricity|power grid|cooling/i],
   [3,/chip|semiconductor|quantum comput|gpu|hbm|neuromorphic|photonic|lithography|packaging|accelerator|processor/i],
   [9,/continual learning|long.term memory|lifelong learning|memory.augmented|catastrophic forgetting/i],
   [10,/multi.agent|agent collaboration|swarm intelligence|collective intelligence/i],
   [5,/reliability|hallucinat|self.verif|replicability|reproducibility|fact.check|self.correct|AI safety|benchmark contamination|robustness of/i],
   [2,/theorem|formal proof|mathematical reasoning|mathematics|combinatorics|logical reasoning/i]]
  const fallback=[4,6,2,8,7,3,1][area]??4
  return choices.find(([,p])=>p.test(r.title))?.[0]??(area===0||area===6?choices.find(([,p])=>p.test(s))?.[0]:null)??fallback
 }
 function evidence(r,s,score,parts){
  const out=(direction,label,reason,factor=1)=>({direction,label,reason,strength:factor*score/100})
  if(r.sample)return out(0,'Архив','Иллюстрация вне текущего расчёта.')
  if(r.policy){
   if(r.kind==='СМИ')return out(0,'Публикация СМИ','Требуется официальный источник.')
   const t=r.title
   if(['Проект','Обсуждение','Уведомление'].includes(r.kind)||/propos|could|would|seek|consult|review|plans? to|draft|may |consider|requests?|applications?|intent|\?/i.test(t))return out(0,'Решение не подтверждено','Проект или неоднозначный статус.')
   const pos=/\b(awards?|awarded|approves?|invests?|launches?|opens?|commits?|allocates?|increases?|lifts?|eases?|expands?)\b.{0,55}(fund|grants?|research|semiconductor|chips?|subsid|investment|ai\b|export ban|restrictions|access|[£$€])|new (research )?funding for|funding boost/i.test(t)
   const neg=/funding cuts?|reduces? funding|budget cuts?|imposes?.{0,30}(ban|restrictions|controls)|tightens? .{0,20}controls|implementation of .*controls|suspends? funding|new export restrictions|cancel[s]? (research|grants?)/i.test(t)
   if(pos===neg||score<65||/not |denies|delay|reverses?|rejects?/i.test(t))return out(0,'Нужна проверка','Направление влияния не определено.')
   return out(pos?1:-1,pos?'Поддержка':'Ограничение','Предварительно по заголовку. Для разных стран эффект может различаться.',r.kind==='Правило'?1:.55)
  }
  if(/^(retract|withdrawn|erratum|correction|corrigendum)|retracted (article|publication)/i.test(r.title))return {...out(0,'Отзыв или поправка','Автоматический вклад исключён.'),withdrawn:true}
  if(/\b(review|meta.analysis|survey|protocol|perspective|editorial|questionnaire|adoption)\b/i.test(r.title))return out(0,'Обзор или план','Нет отдельного результата для расчёта.')
  if(r.kind==='Препринт')return out(0,'Препринт','Можно учесть вручную после проверки.')
  if(!r.abstract)return out(0,'Нет аннотации','Для вывода недостаточно сведений.')
  if(/(we |our (study |analysis )?)?(failed to (independently )?(replicate|reproduce)|could not (reproduce|replicate))|replication (failed|failure)|не удалось воспроизвести/i.test(r.abstract)&&!/previous|prior work|earlier studies|however|whereas|although/i.test(r.abstract))return out(-1,'Неудачная репликация','Есть прямой признак невоспроизводимости. Нужна проверка по первоисточнику.',.8)
  if(invalid.test(s)||/not (yet )?(validat|compar|reproduc|confirm)|lack(s|ing)? (of )?(external |independent )?validation|non.inferior|no evidence|not outperform|performed worse/i.test(s))return out(0,'Нет подтверждения','Выявлено отрицание или неоднозначный результат. Прирост не начислен.')

  const rep=/independent(ly)? (replicat|reproduc)|replication study|successfully replicated/i.test(s)
  const win=/outperform(ed|s|ing)?\b|superior (performance|to)|surpass(ed|es)?\b|significantly (improv|reduc)|improved (the )?(accuracy|performance|efficiency)|confirmed (the|previous)|successfully (replicated|reproduced)|new state.of.the.art|achiev(ed|es) (a |the )?(new |higher |better )?(state.of.the.art|best)|превзошл/i.test(r.abstract)
  if(!win||!(parts[1].value||rep)||!(parts[3].value||rep)||score<55&&!rep)return out(0,'Для чтения','Не хватает сочетания явного улучшения, проверки и численного результата.')
  return out(1,rep?'Заявлена репликация':'Признаки улучшения','Предварительный вывод по аннотации. Полный текст и независимость авторов не проверялись.',rep?1.4:.8)
 }

 const areas=['Модели и ПО','Биология и медицина','Математика','Робототехника','Физика и материалы','Чипы и вычисления','Наука и образование']
 const patterns=[/neural|software|generative ai|code generation|language model|agentic|artificial intelligence|deep learning|machine learning|\bai\b|llm|transformer|computer science|data science/i,/biotech|biomed|glioma|urolog|ultrasound|tumou?r|oncolog|radiolog|cardiac|surgical|surgery|neurolog|life science|clinical|medical|genom|genet|protein|drug discovery|cancer|disease|therap|imaging|patient|pharma|health|biolog|cellular|hospital|diagnos/i,/theorem|mathemat|conjecture|geometr|algebra|formal proof|combinator|calculus/i,/robot|autonomous driv|embodied|manipulat|humanoid/i,/physics|physical science|material|astrophys|atom|chemical|quantum|cosmolog|astronom|batter(y|ies)|fusion energy|solar|climate|energy research|superconduct/i,/semiconductor|\bchip(s|set)?\b|accelerator|\bgpu|computing infrastructure|microelectron|data cent(er|re)|processor|\bhbm\b|photonic|supercomput/i,/research funding|research and development|science|scientist|university|innovation|research grants|\bresearch\b/i]
 function category(s){return [5,1,3,2,4,0,6].find(i=>patterns[i].test(s))}
 const measures=[
 [/sanction|export|import|tariff|licen[cs]|restriction|embargo|\bban\b|prohibit/i,'Доступ к технологиям','Проверьте, для каких стран и организаций меняются условия поставок и выдачи лицензий.'],
 [/\bfund(?:ing|s|ed)?\b|budget|invest|subsid|grant|finance|spending|cuts|tax credit|appropriation/i,'Финансирование','Сравните заявленный бюджет с выделенными средствами и проверьте сроки выплат.'],
 [/regulat|legislat|law\b|rule\b|bill\b|requirement|policy|compliance|guidance|standard|reform|\bact\b/i,'Регулирование','Уточните стадию принятия, дату вступления в силу и исключения для исследований.'],
 [/treaty|cooperat|collaborat|partnership|agreement|accord|visa|state support|trade practices/i,'Сотрудничество','Проверьте, меняется ли доступ научных групп к партнёрам, оборудованию или данным.']]
 function analyze(r){
 const s=[r.title,r.abstract,r.tags].join(' '),topic=category(r.title)
 const area=r.area??(topic===0||topic===6||topic==null?category(s)??0:topic)
 const parts=[];function pts(label,value,limit){parts.push({label,value,limit})}
 let effect='',note=''
 if(r.policy){
 const m=measures.find(a=>a[0].test(s))
 if(!r.sample&&(!m||category(s)==null&&r.i!==14))return null
 if(!r.sample&&r.i===5&&(!/scientific|science|research|r&d|\ba[i]\b|artificial intelligence|laborator|chip|quantum|biotech|semiconductor|life sciences/i.test(r.title)||/governance|register of interests|newsletter|transparency data|\bv\b|appointments|appoints|closed opportunities/i.test(r.title)))return null
 if(r.i===4&&!/biotech|semiconductor|processor|medical device|clinical trial|research|\bAI\b|artificial intelligence|microelectron|chips?\b|technology transfer|computing|export control|biologics|nuclear reactor/i.test(s))return null
 if(r.kind==='СМИ'&&/stock price|stock forecast|analyst rating|price target|market size|market report|stocks to buy/i.test(r.title))return null
 effect=m?.[1]||'Условия исследований';note=m?.[2]||''
 const official=r.kind!=='СМИ'
 pts(official?'Источник государственного органа':'Сообщение СМИ',official?30:8,30)
 pts('Указан механизм влияния',m?25:0,25)
 pts('Упомянута конкретная отрасль',area!==6?15:0,15)
 pts('Есть сумма или численный ориентир',/[$£€]\s?\d|\d+([.,]\d+)?\s?(%|million|billion|trillion|млрд|млн)/i.test(s)?10:0,10)
 pts('Стадия по типу документа',r.kind==='Правило'?20:r.kind==='СМИ'?0:['Проект','Обсуждение'].includes(r.kind)?5:10,20)
 }else{
 if(!r.sample&&r.i!==0&&(r.i!==15||r.backup)&&area!==5&&!/\b(ai|ml|llms?|gpt|deep neural|transformers?|alphafold)\b|machine learning|deep learning|artificial intelligence|neural network|large language model|diffusion model|reinforcement learning|computer vision/i.test(s))return null
 const checks=!invalid.test(s)&&!/no external validation|lack of external validation/i.test(s)&&/external(ly)? valid|prospective|randomi[sz]ed|blinded|independent (cohort|test|valid)|real[- ]world|formal proof|lower bounds|in vivo|experimentally verified/i.test(s)
 const compare=!invalid.test(s)&&/benchmark|compar|versus|baseline|outperform|state.of.the.art|lower bound|improv|surpass|higher than/i.test(s)
 const metrics=/\d(\.\d+)?\s?(%|×|x\b|fold\b|ms\b|of \d+|billion|million|benchmarks?|tasks?|datasets?)|[=<>]\s?0\.\d|\b(auc|accuracy|f1)\b.{0,24}\d/i.test(s)
 const open=/github\.com|code (is |and data (are )?)?(available|released)|open.source|open.weight|publicly available|data (are |is )?available/i.test(s)
 const broad=/across (\w+ ){0,3}(tasks|datasets|domains|benchmarks|hospitals|countries|models)|multi.?cent(er|re)|\b([2-9]|\d\d+) (tasks|benchmarks|datasets|cohorts)|multiple (datasets|tasks|domains)|nine tasks/i.test(s)
 pts(r.kind==='Препринт'?'Препринт':r.kind==='Отчёт компании'?'Отчёт разработчика':'Тип публикации',r.kind==='Препринт'||r.kind==='Отчёт компании'?8:20,20)
 pts('Упоминание практической или строгой проверки',checks?25:0,25)
 pts('Сравнение с другими методами',compare?20:0,20)
 pts('Численные результаты или масштаб',metrics?10:0,10)
 pts('Несколько задач или наборов данных',broad?10:0,10)
 pts('Признаки открытого кода или данных',open?10:0,10)
 pts('Цитирования в каталоге',Math.min(5,Math.ceil(Math.log2(1+(+r.refs||0)))),5)
 note=checks?'В описании есть признаки проверки. Посмотрите, кто её проводил и как отбирались примеры.':compare?'Есть сравнение методов. Проверьте, одинаковыми ли были условия тестирования.':'По доступному описанию трудно оценить надёжность. Для вывода нужна полная работа.'
 }
 if(r.policy){
 const channel=['сроки обучения и доступ к моделям','стоимость экспериментов и сроки проверки результатов','доступ к вычислениям и совместным проектам','поставки компонентов и испытания прототипов','доступ к лабораториям и опытным установкам','стоимость и сроки поставок ускорителей','объём и длительность исследовательских программ'][area]
 const lever=effect==='Доступ к технологиям'?'Изменения правил поставок могут повлиять на ':effect==='Финансирование'?'Изменение бюджетов может повлиять на ':effect==='Сотрудничество'?'Условия сотрудничества могут повлиять на ':'Новые требования могут повлиять на '
 note=lever+channel+'. '+note
 }
 const score=parts.reduce((n,p)=>n+p.value,0)
 const field=topicFor(r,s,area)
 const signal=evidence(r,s,score,parts)
 return {...r,area,effect,note,parts,score,field,...signal}
 }
 function rank(rows){
 const seen=new Set(),list=[]
 for(let r of rows.map(analyze).filter(Boolean).sort((a,b)=>Number(!!b.withdrawn)-Number(!!a.withdrawn)||Number(a.kind==='СМИ')-Number(b.kind==='СМИ')||b.score-a.score||b.day.localeCompare(a.day))){
 const ids=[r.link.replace(/^http:/,'https:').replace(/[?#].*$/,'').replace(/(arxiv.org\/abs\/[0-9.]+)v\d+/i,'$1'),r.doi?.toLowerCase(),'t'+r.title.toLowerCase().replace(/^(retraction (notice )?(to|of|for)|retracted( article)?|withdrawn|correction to)[: ]+/i,'').replace(/[^\p{L}\p{N}]/gu,'')].filter(Boolean)
 if(ids.some(id=>seen.has(id))){ids.forEach(id=>seen.add(id));continue}
 if(r.policy){
 const words=v=>new Set(v.title.toLowerCase().match(/[a-z0-9]+/g)?.filter(k=>k.length>2||/^\d/.test(k)))
 const keys=words(r)
 if(keys.size>=7&&list.some(v=>{if(!v.policy||v.area!==r.area)return false;const more=words(v);return [...keys].filter(k=>more.has(k)).length/Math.max(keys.size,more.size)>.82}))continue
 }
 ids.forEach(id=>seen.add(id));list.push(r)
 }
 return list
 }
 return {areas,analyze,rank}
}

function chartModel(){
 const names=['Улучшение самого ИИ','Автономные исследования','Логика и математика','Чипы и вычисления','Алгоритмы и ПО','Надёжность и проверка','Биология и медицина','Физика и материалы','Робототехника','Память и обучение','Коллективная работа ИИ','Цена и энергоэффективность']
 const weights=[16,12,10,10,10,8,7,6,6,5,5,5]
 const defaults={weights,auto:14,learning:16,power:6,lab:32,quality:80,finance:0,parallel:3,lead:6,shock:0,when:2031,threshold:2,live:true}
 const total=v=>v.reduce((a,b)=>a+b,0)
 const avg=v=>total(v)/v.length
 function history(db,w){
  const sum=total(w)
  const mat=Array.from({length:17},()=>w.map(()=>0))
  for(const [yr,id,,score,check] of db.legacy)mat[Math.max(0,yr-2010)][id]+=score/100*(.5+check/10)
  const annual=mat.map((row,y)=>row.map((v,i)=>[v*w[i]/sum,Math.log1p(db.cnt[i][y])*w[i]/sum]))
  const scale=[0,1].map(k=>total(annual.flat().map(v=>v[k])))
  let accum=0
  const per=annual.map((r,y)=>{
    let contributions=r.map(([a,b])=>80*a/scale[0]+20*b/scale[1])
    const diff=total(contributions);accum+=diff
    return {year:y+2010,level:y===16?100:accum,pace:y?diff:null,contributions}
  })
  return per
 }
 function signals(rows,config,today){
  const inputs=[],sectors=names.map(()=>0),policies=names.map(()=>0),w=config.weights
  for(const r of rows){
   if(!r.direction||r.sample||!r.day||r.withdrawn)continue
   const age=(Date.parse(today)-Date.parse(r.day))/86400000
   if(!Number.isFinite(age)||age<0||age>30)continue
   const source=r.policy?policies:sectors
   const m=r.direction*r.strength*Math.exp(-age/30)
   source[r.field]+=m
   inputs.push({r,m})
  }
  const blend=v=>total(v.map((s,i)=>Math.tanh(s/3)*w[i]/total(w)))
  return {sectors,policies,science:blend(sectors),political:blend(policies),inputs}
 }
 function simulate(db,c,s,cut=16,horizon=14){
  const hist=history(db,c.weights).slice(0,cut+1),inc=hist.at(-1).pace
  const w=c.weights.map(x=>x/total(c.weights)),init=c.auto/100
  const feedback=w[0]+w[1]+w[4]+w[5]+w[9]+w[10]
  const infra=w[3]+w[11],physical=w[6]+w[7]+w[8]
  const paths=[-1,0,1].map(z=>{
   let a=init,L=hist.at(-1).level,cycle=1
   const floor=Math.max(.03,Math.min(.9,c.lab/100+(physical-.19)*.5-z*.12))
   const par=1+(c.parallel-1)*c.quality/100
   const initial=(1-init)+init/par
   const points=hist.map(r=>({...r,autonomy:r.year===2026?c.auto:null,cycle:r.year===2026?1:null,without:r.year===2026?1:null}))
   for(let y=1;y<=horizon;y++){
    const decay=Math.exp(-(y-1)/3)
    const sci=c.live?s.science*decay:0,pol=c.live?s.political*decay:0
    const power=(c.power/100+.035*z)*(.6+2.5*infra)
    const learn=(c.learning/100+.075*z)*(.45+feedback)*c.quality/80
    const step=cut===16&&2010+cut+y>=c.when?1+c.shock/100:1
    const resources=step*Math.exp((power+c.finance/100*.32)*y+.24*pol)
    const gain=learn*(1+feedback*Math.log(Math.max(.25,cycle)))+.30*sci
    a=1/(1+(1/a-1)*Math.exp(-gain))
    const effort=(1-a)+a/par
    cycle=1/(floor+(1-floor)*effort/initial/resources)
    const without=1/(floor+(1-floor)/resources)
    const pace=inc*cycle*Math.exp(.38*sci+.19*pol+z*.16)
    L+=pace
    points.push({year:2010+cut+y,level:L,pace,autonomy:a*100,cycle,without})
   }
   return points
  })
  const dates=paths.map(p=>p.find((r,i)=>i>17&&[r,p[i-1]].every(v=>v.autonomy>=50&&v.cycle>=c.threshold))?.year||null)
  return {hist,inc,paths,dates}
 }
 function backtest(db,c){
  const w=c.weights
  const per=history(db,w),series=per.slice(1).map(v=>v.pace)
  return [1,3,5].map(h=>{
   let errors=[],naive=[],model=[]
   for(let i=5;i+h<=series.length;i++){
    const actual=total(series.slice(i,i+h)),est=h*avg(series.slice(i-5,i))
    const test=simulate(db,c,{science:0,political:0},i).paths[1]
    model.push(Math.abs(actual-(test[i+h].level-per[i].level)))
    errors.push(Math.abs(actual-est));naive.push(Math.abs(actual-h*series[i-1]))
   }
   return {h,n:errors.length,mae:avg(errors),last:avg(naive),model:avg(model)}
  })
 }
 function shifted(path,field,year,lead){
  const j=year-2010
  if(year<2026||j>=path.length||j===path.length-1&&lead)return null
  return path[j][field]+(lead?(path[j+1][field]-path[j][field])*lead/12:0)
 }
 return {names,weights,defaults,history,simulate,backtest,signals,shifted,total}
}

const db={"legacy":[[2007,2,"MaLARea · поиск доказательств",42,2],[2014,2,"Выбор лемм для доказательств",47,2],[2016,2,"DeepMath",37,2],[2019,2,"HOList",32,2],[2020,2,"AI Feynman",52,2],[2021,2,"Теория узлов",58,3],[2022,2,"AlphaTensor",83,3],[2022,2,"Поиск формальных доказательств",53,3],[2023,2,"FunSearch",83,3],[2025,2,"Умножение комплексных матриц",83,3],[2025,2,"Упаковка сфер",78,3],[2026,2,"Гипотеза Эрдёша о единичных расстояниях",84,4],[2026,2,"Девять чисел Рамсея",68,3],[2026,2,"Великая теорема Ферма",63,3],[2010,6,"Связывание молекул с белками",32,2],[2011,6,"Прогноз при раке молочной железы",27,2],[2011,6,"Внутренние контакты белка",27,2],[2013,6,"Деление клеток",32,2],[2014,6,"Распознавание голосов птиц",27,2],[2015,6,"DeepSEA",47,2],[2016,6,"Диабетическая ретинопатия",37,2],[2017,6,"Классификация кожных образований",37,2],[2018,6,"DeepVariant",47,2],[2018,6,"Заболевания сетчатки",37,2],[2018,6,"Животные на фотоловушках",32,2],[2019,6,"Нарушения сердечного ритма",37,2],[2020,6,"AlphaFold 2",65,5],[2020,6,"Антибактериальная активность галицина",43,3],[2020,6,"Маммография в двух странах",37,2],[2020,6,"Морские млекопитающие",27,2],[2021,6,"RoseTTAFold",57,2],[2022,6,"Более 200 млн структур белков",47,2],[2022,6,"Белки с заданными участками",53,3],[2023,6,"AlphaMissense",37,2],[2023,6,"MASAI и нагрузка на врачей",43,3],[2023,6,"RFdiffusion",58,3],[2023,6,"ESMFold",47,2],[2024,6,"AlphaFold 3",57,2],[2025,6,"Рентосертиб",48,3],[2026,6,"AlphaGenome",52,2],[2026,6,"MASAI и пропущенные опухоли",43,3],[2026,6,"AlphaFold Kinome",35,0],[2010,7,"Galaxy Zoo",27,2],[2012,7,"Энергия молекул",37,2],[2012,7,"Красное смещение галактик",27,2],[2013,7,"Вспышки на Солнце",27,2],[2014,7,"Поиск частиц в коллайдере",37,2],[2015,7,"Звёзды и галактики",27,2],[2015,7,"Свойства соединений",32,2],[2016,7,"Сплавы с памятью формы",53,3],[2016,7,"Экстремальная погода",27,2],[2017,7,"Экзопланета Kepler-90i",48,3],[2017,7,"Квантовая задача многих тел",52,2],[2018,7,"Повторные подземные толчки",37,2],[2019,7,"Эль-Ниньо",42,2],[2019,7,"Поиск материалов в научных текстах",42,2],[2019,7,"Слабые землетрясения",32,2],[2021,7,"Осадки на ближайшие часы",42,2],[2021,7,"Электронная структура вещества",52,2],[2021,7,"301 экзопланета",53,3],[2023,7,"Кристаллы GNoME",52,2],[2023,7,"GraphCast",52,2],[2024,7,"GenCast",47,2],[2024,7,"Наводнения на реках",47,2],[2025,7,"Тропические циклоны",42,2],[2025,7,"MatterGen",52,2],[2025,7,"Светящиеся органические материалы",53,3],[2026,7,"Рассеяние глюонов",73,3],[2026,7,"WeatherNext Cyclones",45,0],[2026,7,"Архив телескопа «Хаббл»",48,3],[2026,7,"Поиск планет в данных TESS",35,0],[2010,8,"Обучение вертолёта фигурам высшего пилотажа",53,3],[2012,4,"AlexNet",50,5],[2014,4,"Состязательные нейросети",57,2],[2015,4,"ResNet",55,5],[2017,4,"Transformer",57,2],[2018,8,"Ловкость роботизированной кисти",58,3],[2019,7,"Срок службы аккумуляторов",37,2],[2019,8,"Кубик Рубика в одной руке",48,3],[2021,3,"Компоновка микросхем с помощью нейросети",62,2],[2022,7,"Управление плазмой",63,3],[2024,7,"Предотвращение неустойчивости плазмы",63,3],[2024,7,"Материал для аккумуляторов",43,3],[2025,8,"Gemini Robotics On-Device",53,3],[2026,8,"Gemini Robotics 2.5",50,0],[2008,4,"MILEPOST GCC · настройка компилятора",42,2],[2011,4,"GenProg · исправление дефектов программ",52,2],[2014,4,"Изучение правил написания кода",32,2],[2016,4,"DeepCoder · синтез программ по примерам",47,2],[2017,5,"RobustFill · синтез программ с шумными данными",47,2],[2018,4,"code2vec · анализ программ",32,2],[2019,4,"Pythia · дополнение кода",37,2],[2020,4,"TransCoder · перевод кода между языками",47,2],[2021,4,"Codex · генерация программ",57,2],[2022,4,"AlphaCode · спортивное программирование",62,2],[2023,11,"AlphaDev",74,4],[2025,4,"Gemini Deep Think · финал ICPC",69,4],[2026,11,"Qwen3-Coder-Next · программирование",57,2],[1997,2,"Deep Blue · шахматы",70,5],[2011,2,"Watson",65,5],[2016,2,"AlphaGo",80,5],[2020,2,"GPT-3",52,2],[2022,2,"ChatGPT",50,0],[2022,2,"Древнегреческие надписи",37,2],[2023,2,"GPT-4",52,2],[2023,2,"Свиток из Геркуланума",49,4],[2024,2,"AlphaGeometry",57,2],[2024,2,"Олимпиадная математика",59,4],[2024,2,"303 геоглифа Наски",48,3],[2025,2,"Золотой уровень на IMO",70,5],[2025,2,"Латинские надписи",37,2],[2025,2,"DeepSeek-R1 · рассуждения",57,2],[2009,1,"Adam · автоматизация научных экспериментов",58,3],[2013,1,"Игры Atari",52,2],[2017,0,"AlphaGo Zero · обучение через игру с собой",62,2],[2018,1,"Планирование химического синтеза",57,2],[2024,1,"SWE-agent · решение задач в репозитории",57,2],[2024,1,"Мобильные роботы в химической лаборатории",58,3],[2026,1,"Aletheia",65,0],[2026,1,"Формальный поиск доказательств",68,3],[2026,1,"SparksMatter",52,2],[2026,10,"Команда агентов Claude · создание компилятора C",62,2],[2009,0,"Автоматический выбор модели методом роя частиц",37,2],[2012,0,"Байесовская оптимизация параметров обучения",37,2],[2013,0,"Auto-WEKA · выбор и настройка алгоритмов",47,2],[2015,0,"Auto-sklearn · выбор алгоритмов и обработки данных",52,2],[2016,0,"Поиск архитектур с обучением с подкреплением",57,2],[2017,0,"NASNet · перенос архитектур на новые данные",62,2],[2018,0,"DARTS · дифференцируемый поиск архитектур",57,2],[2019,0,"Single Path One-Shot · поиск архитектур",52,2],[2020,0,"AutoML-Zero · поиск алгоритмов обучения",62,2],[2022,0,"Self-Instruct · создание обучающих инструкций",47,2],[2023,0,"Lion · алгоритм оптимизации для обучения сетей",67,2],[2024,5,"Модели, оценивающие собственные ответы",42,2],[2025,11,"AlphaEvolve · ускорение обучения Gemini",77,2],[2026,0,"Codex · помощь инженерам в отладке обучения",40,0]],"cnt":[[2,0,1,0,5,3,4,7,19,59,100,249,285,365,418,546,584],[1,1,1,0,1,0,2,2,4,0,9,3,7,11,12,40,126],[24,8,13,12,16,13,10,9,18,22,11,8,9,9,10,16,35],[1,0,1,9,9,8,23,29,67,109,168,191,266,331,375,549,641],[539,632,749,982,1205,1580,2265,4119,8306,15286,24295,33140,40785,51140,70055,97173,119869],[0,0,0,0,0,0,1,0,2,3,11,6,10,33,20,57,144],[17,25,26,28,30,79,73,126,214,360,574,818,982,1145,1529,2129,3095],[2,2,1,1,10,11,21,36,76,128,251,357,458,644,838,1327,2632],[79,104,104,96,111,99,80,106,125,163,203,234,266,270,313,473,697],[0,1,1,3,5,3,5,8,21,35,46,79,116,126,219,347,599],[307,330,399,493,516,535,548,558,617,759,753,786,968,1108,1342,1755,2681],[2,0,1,2,0,1,3,1,6,12,19,30,37,61,63,95,121]],"qs":["(\"neural architecture search\" OR \"automated machine learning\" OR \"meta-learning for\" OR \"automatic machine learning\" OR \"self-improving language\")","(\"autonomous discovery\" OR \"autonomous laboratory\" OR \"self-driving laboratory\" OR \"AI scientist\" OR \"automated scientific discovery\")","(\"automated theorem proving\" OR \"automated reasoning\" OR \"mathematical reasoning with\" OR \"formal theorem proving\" OR \"neural theorem\" OR \"automated mathematical\")","(\"AI accelerator\" OR \"deep learning accelerator\" OR \"neural network accelerator\" OR \"neuromorphic computing\" OR \"photonic neural network\")","(\"deep learning\" OR \"machine learning\" OR \"code generation\" OR \"language models\")","(\"robustness of neural networks\" OR \"trustworthy artificial intelligence\" OR \"uncertainty quantification in deep learning\" OR \"hallucination detection\")","(\"deep learning\" OR \"machine learning\") AND (\"protein\" OR \"clinical\" OR \"medical imaging\" OR \"genomics\")","(\"machine learning\" OR \"deep learning\") AND (\"materials discovery\" OR \"quantum\" OR \"chemistry\" OR \"physics\")","(\"robot learning\" OR \"robotic manipulation\" OR \"robotic grasping\" OR \"autonomous robots\")","(\"continual learning\" OR \"lifelong machine learning\" OR \"memory augmented neural\" OR \"catastrophic forgetting\" OR \"long-term memory in large language\")","(\"multi-agent reinforcement learning\" OR \"multi-agent collaboration\" OR \"multi-agent systems\")","(\"energy efficient deep learning\" OR \"efficient inference for\" OR \"neural network compression\" OR \"model quantization\" OR \"efficient transformers\" OR \"neural network quantization\") AND (\"neural\" OR \"deep learning\" OR \"learning\" OR \"language model\" OR \"transformers\" OR \"model quantization\")"],"total":3830}
const html=en=>`<!DOCTYPE html><html lang="${en?'en':'ru'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${en?"Orbita 2.0 · AI Research Radar":"Орбита 2.0 · Радар науки"}</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#f5f7fb;color:#172743;font:16px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",Arial,sans-serif}button,input,select,a{font:inherit;color:inherit}button,select,a{cursor:pointer}button{border:none;background:none;padding:0}button:focus-visible,select:focus-visible,input:focus-visible,a:focus-visible{outline:3px solid #86adff;outline-offset:2px}button:hover,a:hover{color:#2254dc}svg{vertical-align:middle;flex-shrink:0}.wrap{width:min(1160px,93%);margin:auto}header{background:white;border-bottom:1px solid #e4eaf3}header .wrap,.row,.tab,.logo,.tool,.btn,.meta,.score{display:flex;align-items:center}.row{justify-content:space-between;gap:12px}header .wrap{height:74px;gap:38px}.logo{font-size:24px;letter-spacing:-1px;font-weight:750;gap:9px}.tab{font-weight:550;font-size:15px;gap:8px;color:#596a84;align-self:stretch;border-bottom:3px solid transparent;padding-top:3px}.tab.active{border-color:#335cf3;color:#244ddb}.help{margin-left:auto;font-weight:500;gap:7px;display:flex;align-items:center;font-size:14px;color:#445575}
.hero{position:relative;overflow:hidden;border-radius:22px;background:linear-gradient(109deg,#0d204b 2%,#123678 57%,#0749a7);color:#fff;margin:25px 0 20px;padding:32px 38px 34px;isolation:isolate}.hero svg.art{position:absolute;z-index:-1;right:0;height:100%;width:60%;top:0;mask-image:linear-gradient(to right,transparent,#000 50%)}.hero h1{margin:0 0 4px;font-size:clamp(31px,4vw,42px);line-height:1.2;letter-spacing:-1.4px}.hero p{margin:0;color:#d1e1fc;font-size:16px}.btn{display:inline-flex;gap:9px;padding:12px 21px;font-size:16px;line-height:1.35;border-radius:11px;background:#2655de;color:white;font-weight:600;text-decoration:none;justify-content:center}.btn:hover{background:#1741b5;color:white}.hero .btn{background:white;color:#173b86;min-width:154px}.hero .btn:hover{background:#e2edff}.hero .btn:disabled{opacity:.86}.hero .row{justify-content:flex-start;margin-top:23px;gap:19px}.stamp{font-size:14px;color:#dce9ff;max-width:470px}.tool{gap:12px;margin:20px 0}input,select{background:white;border:1px solid #dce3ef;height:47px;border-radius:11px;min-width:0;padding:0 14px;appearance:none}select{padding-right:38px;background:white url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='18' height='18' viewBox='0 0 24 24' fill='none' stroke='%23536a8a' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E") no-repeat right 12px center}.search{flex:1;position:relative}.search input{width:100%;padding-left:44px}.search svg{position:absolute;left:15px;top:13px;color:#526780}input::placeholder{color:#667791}
.grid{display:grid;grid-template-columns:minmax(0,1fr) 305px;gap:23px;align-items:start}.panel,article{background:white;border:1px solid #e0e7f1;border-radius:16px;box-shadow:0 3px 6px #24385e03}.panel{padding:20px;margin-bottom:15px}h2,h3,p{margin:0}h2{font-size:21px;letter-spacing:-.45px}h3{font-size:18px;letter-spacing:-.25px}#count,#summary,.muted,small,time,.meta{color:#596c87;font-size:14px}#results{margin:0 0 13px;min-height:31px}article{margin-bottom:13px;padding:20px 22px;position:relative;transition:border-color .2s}article:hover{border-color:#aabfe9}.meta{gap:10px;flex-wrap:wrap;line-height:1.45;padding-right:36px}.tag{background:var(--bg,#ecf2ff);border-radius:6px;padding:4px 9px;font-size:14px;font-weight:600;color:var(--fg,#244cab)}.bookmark{position:absolute;top:18px;right:19px;padding:5px;color:#647996}.bookmark.on{color:#2857e7}.bookmark.on svg{fill:currentColor}.story{width:100%;text-align:left;display:flex;justify-content:space-between;align-items:center;gap:26px;margin:13px 0}.copy{min-width:0;display:block}.headline{display:block;font-size:20px;letter-spacing:-.38px;font-weight:680;line-height:1.3;overflow-wrap:anywhere}.desc{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;color:#536683;margin-top:7px;font-size:16px;overflow-wrap:anywhere}.score{position:relative;flex-direction:column;justify-content:center;width:68px;height:68px;flex-shrink:0;border-radius:50%;background:radial-gradient(white 60%,transparent 62%),conic-gradient(var(--ink) var(--pct),#ecf0f7 0);font-weight:720;font-size:23px;line-height:1.05;color:var(--ink)}.score span{font-weight:500;font-size:12px;color:#60708a}.source{color:#526782;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.foot{border-top:1px solid #eef1f7;padding-top:13px}.action{color:#2b54ca;font-size:14px;font-weight:600;white-space:nowrap}.bar{display:block;height:6px;background:#edf1f7;border-radius:8px;margin:7px 0 14px}.bar i{display:block;height:100%;border-radius:8px;background:#5274ed}.group{width:100%;font-size:14px;text-align:left}.group[aria-pressed=true]{color:#1645cc;font-weight:bold}.panel h3{margin-bottom:15px}.channel{display:flex;gap:8px;justify-content:space-between;font-size:14px;margin:11px 0}.channel span:last-child{color:#64748b}.bad,.channel .bad{color:#99431b!important}.ok,.channel .ok{color:#007562!important}.msg{font-size:14px;margin:0 0 14px;padding:12px 16px;color:#495e79;background:#eaf0fc;border-radius:11px}.msg:empty{display:none}dialog{width:min(680px,96vw);max-height:90dvh;border:none;padding:0;border-radius:20px;color:inherit}dialog::backdrop{background:#0b1e43a6}#body{padding:25px 27px;overflow-wrap:anywhere}#body p{margin:12px 0;color:#415676}#body h3{margin:21px 0 9px}#body h2{font-size:23px;line-height:1.3;margin:12px 0}.close{position:sticky;top:13px;float:right;background:#edf2fb;border-radius:40px;width:34px;height:34px;margin:13px 13px 0 8px;z-index:1}.point{margin:6px 0;align-items:start;font-size:15px}.point b{white-space:nowrap}.empty{text-align:center;padding:38px 18px}.empty p{margin-bottom:15px}#more{display:block;margin:20px auto 32px}#more[hidden]{display:none}.busy svg{animation:spin .9s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}footer{font-size:14px;color:#546884;padding:18px 0 34px}
@media(max-width:930px){header .wrap{gap:21px}.grid{grid-template-columns:minmax(0,1fr) 248px;gap:14px}.panel{padding:15px}.story{gap:14px}.hero{padding:26px}.tool{display:grid;grid-template-columns:1fr 1fr}.search{grid-column:span 2}.hero svg.art{opacity:.68}}
@media(max-width:760px){header .wrap{height:auto;flex-wrap:wrap;justify-content:space-between;gap:0;padding:12px 0 0}.logo{font-size:22px}.help{order:1}.tab{order:2;font-size:14px;min-height:48px;justify-content:center;margin-top:4px}.tab svg{display:none}.tab:first-of-type{clear:both}.break{width:100%;order:1}.hero{margin:15px 0;padding:22px 17px;border-radius:16px}.hero h1{font-size:28px}.hero p{font-size:14px;max-width:83%}.hero .row{margin-top:18px;gap:12px}.hero .btn{font-size:15px;min-width:129px;padding:12px 15px}.hero svg.art{width:62%;opacity:.44;right:-7%}.stamp{font-size:13px}.grid{display:flex;flex-direction:column}.grid>*{width:100%;min-width:0}.tool{gap:8px;margin:14px 0}.tool select{font-size:14px;padding-left:10px;padding-right:27px;background-position:right 6px center;width:100%}.tool select option{font-size:16px}article{padding:16px 15px}.meta{font-size:13px;gap:7px}.tag{font-size:13px}.bookmark{right:10px;top:11px}.story{align-items:flex-start;gap:9px}.score{width:53px;height:53px;font-size:19px}.score span{font-size:12px}.headline{font-size:18px}.desc{font-size:15px;-webkit-line-clamp:3}.source,.action{font-size:13px}#body{padding:20px}.wrap{width:94%}#results h2{font-size:19px}.tab{letter-spacing:-.3px}#count{font-size:13px}}
@media(max-width:380px){.tab{font-size:13px}.logo{font-size:21px}.help{font-size:13px}.hero h1{font-size:25px}.hero .row{flex-wrap:wrap}}
[hidden]{display:none!important}
body.chartOpen .tool,body.chartOpen .grid,body.chartOpen footer{display:none}
.chartOpen .hero{padding:21px 32px;margin:16px 0}
.chartOpen .hero h1{font-size:34px}.chartOpen .hero .row{margin-top:15px}.chartOpen .hero .btn{padding:10px 18px}
#chart{margin-bottom:36px}#tiles,.duo{display:grid;gap:12px;grid-template-columns:repeat(4,1fr);margin-bottom:15px}.duo{grid-template-columns:1fr 1fr}.duo p,#insight{color:#445a78;font-size:15px;margin:12px 0;line-height:1.55}
#tiles button{border-radius:15px;background:white;border:1px solid #dce4f0;padding:14px 17px;text-align:left;color:#48617d;min-width:0}
#tiles button[aria-pressed=true]{border-color:#3264e8;box-shadow:0 0 0 1px #3264e8;background:#edf4ff;color:#214ed0}
#tiles button:hover{border-color:#4a77ee}#tiles strong{display:block;font-size:15px;letter-spacing:-.18px}#tiles b{font-size:26px;letter-spacing:-.7px;color:#152b50}#tiles svg{width:39%;height:44px}#tiles small{font-size:13px}
.stage{padding:22px 26px 19px}.flex,.inline,.years,#keys,.options,#focusYear,#readout,.control{display:flex;align-items:center;flex-wrap:wrap;gap:9px}.years{padding:3px;border-radius:10px;background:#eff3fa;gap:3px}.years button,.options button{font-weight:600;font-size:14px;border-radius:8px;color:#315178;padding:8px 13px}.years button[aria-pressed=true]{background:white;box-shadow:0 1px 3px #1524451e;color:#244dd1}.options button{color:#244fbc;background:#eef4ff}.options button:hover,.options button[aria-pressed=true]{color:white;background:#2557ca}
#keys{margin:17px 0 5px;color:#4e6484;font-size:14px;gap:7px 20px}#keys i{display:inline-block;margin-right:6px;vertical-align:middle;width:20px;border-top:3px solid}
#canvas{width:100%;height:345px;display:block;cursor:crosshair;touch-action:pan-y;user-select:none}
#focusYear{background:#f3f7fd;padding:12px;border-radius:12px;gap:18px}#yr{height:42px;font-weight:bold;color:#244b9f}#readout{flex:1;gap:9px 28px;font-size:14px;color:#4b6383;font-variant-numeric:tabular-nums}#readout b{display:block;font-size:20px;letter-spacing:-.4px;color:#142f59}
.inline{cursor:pointer;gap:7px;font-size:15px;font-weight:600}.inline input{height:18px;width:18px;padding:0;appearance:auto;accent-color:#2558d5;margin:0}
.control{justify-content:space-between;border-bottom:1px solid #edf1fa;padding:10px 0;flex-wrap:nowrap;font-size:15px}.control input,.control select{width:88px;flex-shrink:0;padding-left:9px;height:41px}.control select{width:115px}.control small{display:block}.control b{white-space:nowrap}
#body .options{margin:14px 0}.wide{width:100%}table{width:100%;border-collapse:collapse;font-size:14px;text-align:right;font-variant-numeric:tabular-nums}td,th{padding:9px 3px;border-bottom:1px solid #e1e8f3}td:first-child,th:first-child{text-align:left}thead{color:#486182}tr.accent{background:#eaf2ff;color:#1d4db4}.entry{border-top:1px solid #dae4f3;margin-top:12px;padding-top:12px;text-align:left;width:100%;display:block;overflow-wrap:anywhere}.entry small{display:block}.entry a,#body p a{color:#2757c3}.status{font-size:14px;margin:6px 0;color:#56708e}.sticky{position:sticky;bottom:0;background:white;padding:9px 0}
@media(max-width:930px){#tiles{grid-template-columns:1fr 1fr;gap:9px}.duo{grid-template-columns:1fr;gap:0}#tiles svg{max-width:98px}.tab{font-size:14px}header .wrap{gap:13px}}
@media(max-width:760px){.chartOpen .hero{padding:17px 16px;margin:12px 0}.chartOpen .hero h1{font-size:26px}.chartOpen .hero .row{margin-top:12px}.hero p{max-width:100%}header .wrap{gap:0}.tab{font-size:13px;min-height:43px}#tiles{margin-bottom:12px}#tiles button{padding:9px 11px;border-radius:12px}#tiles b{font-size:21px}#tiles strong{font-size:14px}#tiles svg{height:32px;width:36%}#tiles small{font-size:12px}
.stage{padding:14px 12px}.stage h2,.duo h2{font-size:19px}.years button,.options button{font-size:13px;padding:8px 10px}#keys{font-size:12px;gap:6px 12px;margin-top:11px}#keys i{width:14px}#canvas{height:292px}#focusYear{gap:9px;padding:9px;align-items:start}#readout{font-size:12px;gap:6px 11px;display:grid;grid-template-columns:1fr 1fr}#readout b{font-size:16px}#yr{font-size:16px;padding-left:9px;padding-right:25px;background-position:right 5px center}.options{gap:7px}#insight,.duo p{font-size:14px}table{font-size:13px}#body{padding:16px}.duo .panel{margin-bottom:10px}.logo{font-size:20px}}
@media(max-width:425px){.tab[data-tab="2"]{font-size:0}.tab[data-tab="2"]:after{content:'${en?"Saved":"Закладки"}';font-size:13px}.tab[data-tab="1"]{font-size:0}.tab[data-tab="1"]:after{content:'${en?"Policy":"Политика"}';font-size:13px}#tiles strong{font-size:13px}.help,.tab{font-size:12px}}
.lang{display:inline-flex;gap:2px;background:#f1f5fb;border:1px solid #e0e7f3;border-radius:10px;padding:3px}
.lang a{display:block;color:#455f83;padding:5px 9px;border-radius:7px;font-size:13px;font-weight:650;text-decoration:none}
.lang a[aria-current=true]{background:white;color:#2353cf;box-shadow:0 1px 3px #1d37782b}
header .wrap{gap:clamp(11px,2.25vw,33px)}.tab,.logo,.help{white-space:nowrap}
#milestones{padding:15px 0;margin-bottom:12px;border-top:1px solid #e1e8f5}
#milestones summary{cursor:pointer;color:#2455bf;font-weight:600;font-size:14px}#milestones p{font-size:14px;margin:10px 0}
.compare{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:10px 0 14px}
.compare div{background:#f6f8fc;border-top:3px solid var(--accent);border-radius:8px;padding:12px}
.compare b,.compare strong,.compare small{display:block}.compare strong{font-size:21px}.compare b{font-size:14px;color:var(--accent)}
#readout span{padding-left:9px;border-left:3px solid var(--accent,#b6c7e0)}
@media(max-width:1000px){header .wrap{gap:10px}.help{font-size:13px}.tab{font-size:13px}.logo{font-size:20px}.lang a{padding:5px 7px}}
@media(max-width:840px){header .wrap{height:auto;flex-wrap:wrap;justify-content:space-between;gap:0;padding:10px 0 0}.logo{font-size:20px;gap:5px}.logo svg{width:30px}.help{order:0;margin-right:14px}.lang{order:0}.break{width:100%;order:1}.tab{order:2;min-height:43px;margin-top:4px;justify-content:center}.compare{grid-template-columns:1fr;gap:6px}.compare div{border:0;border-left:3px solid var(--accent);display:grid;grid-template-columns:1fr auto;align-items:center;gap:1px 8px;padding:7px 10px}.compare strong{font-size:17px;grid-row:1/3;grid-column:2}.compare small{font-size:12px}}
@media(max-width:490px){.logo{font-size:17px}.help{font-size:12px;margin-right:7px;gap:4px}.help svg{width:16px}.lang a{font-size:12px;padding:5px 6px}#readout{gap:6px}.stage h2{font-size:18px}#readout span{padding-left:5px}#tiles strong{font-size:13px}#tiles .row{gap:5px}.tab{font-size:13px}}
@media(max-width:380px){.help svg{display:none}.logo svg{width:24px}.logo{font-size:16px}.tab{font-size:12px}#tiles strong{font-size:12px}#tiles svg{width:31%}#readout{grid-template-columns:1fr}#tiles b{font-size:18px}}
</style></head><body>
<header><div class="wrap"><div class="logo"><svg width="37" height="37" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="14" fill="#2957ef"/><ellipse cx="20" cy="20" rx="20" ry="7" transform="rotate(-36 20 20)" stroke="#749bff" stroke-width="2.5" fill="none"/><circle cx="30" cy="10" r="3.3" fill="#43dcce"/></svg>${en?"Orbita 2.0":"Орбита 2.0"}</div>
<div class="break"></div><button class="tab" data-tab="3">${en?"Charts":"Графики"}</button><button class="tab active" data-tab="0">${en?"Research":"Исследования"}</button><button class="tab" data-tab="1">${en?"Science policy":"Политика и наука"}</button><button class="tab" data-tab="2">${en?"Saved":"Сохранённые"}</button><button id="how" class="help">${en?"Methodology":"Как считаем"}</button><nav class="lang" aria-label="${en?'Language':'Язык'}"><a lang="en" hreflang="en" id="en" href="?lang=en" aria-current="${en}">EN</a><a lang="ru" hreflang="ru" id="ru" href="?lang=ru" aria-current="${!en}">RU</a></nav></div></header>
<main class="wrap"><section class="hero"><svg class="art" viewBox="0 0 620 230" preserveAspectRatio="xMidYMid slice" aria-hidden="true"></svg>
<h1 id="heading">${en?"Scientific discoveries":"Научные открытия"}</h1><p id="sub">${en?"AI research and its impact on science":"Исследования ИИ и их значение для науки"}</p>
<div class="row"><button class="btn" id="refresh">${en?"Refresh":"Обновить"}</button><span class="stamp" id="stamp" role="status"></span></div></section>
<section id="chart" hidden aria-label="${en?"AI analytics":"Аналитика ИИ"}">
 <div id="tiles" role="group" aria-label="${en?"Choose a chart":"Выбор графика"}"></div>
 <section class="panel stage">
  <div class="row flex"><div><h2 id="metric"></h2><small id="units"></small></div><div class="years"><button id="full">2010–2040</button><button id="ahead">2026–2040</button></div></div>
  <div id="keys"></div>
  <svg id="canvas" role="slider" tabindex="0" aria-label="${en?"Select a year on the chart":"Выберите год на графике"}" aria-valuemax="2040"></svg>
  <div id="focusYear"><select id="yr" aria-label="${en?"Values by year":"Значения за год"}"></select><div id="readout" aria-live="polite"></div></div>
  <div id="insight"></div><section id="milestones" hidden></section>
  <div class="options"><button id="table">${en?"Yearly data":"По годам"}</button><button id="tune">${en?"Edit assumptions":"Настроить сценарий"}</button><button id="audit">${en?"Backtest":"Проверка прогноза"}</button><button id="method">${en?"Methodology":"Как считаем"}</button></div>
 </section>
 <div class="duo"><section class="panel"><div class="row"><h2>${en?"Event impact":"Влияние событий"}</h2><label class="inline"><input type="checkbox" id="live">${en?"Include":"Учесть"}</label></div><p id="impactSummary"></p>
 <div class="options"><button id="impact">${en?"View impact":"Разбор изменений"}</button><button id="log">${en?"History":"История"}</button></div></section>
 <section class="panel"><h2>${en?"Index data":"Основа индекса"}</h2><p id="scope"></p><div class="options"><button id="archive">${en?"Research catalog":"Каталог работ"}</button><button id="weights">${en?"Field contributions":"Вклад направлений"}</button></div></section></div>
</section>
<div id="msg" class="msg" role="status"></div><div class="tool"><label class="search"><input id="query" aria-label="${en?"Search the feed":"Поиск в ленте"}" type="search" placeholder="${en?"Search the feed":"Поиск в ленте"}"></label><select id="area" aria-label="${en?"Field":"Направление"}"></select><select id="sort" aria-label="${en?"Sort by":"Сортировка"}"><option value="score">${en?"Highest priority":"По важности"}</option><option value="date">${en?"Newest first":"Сначала новые"}</option><option value="fresh">${en?"New only":"Только новые"}</option></select></div>
<div class="grid"><section><div id="results" class="row"><h2>${en?"Research feed":"Лента работ"}</h2><span id="count"></span></div><div id="feed"></div><button class="btn" id="more">${en?"Show more":"Показать ещё"}</button></section><aside><section class="panel"><h3>${en?"By field":"По направлениям"}</h3><div id="groups"></div></section><section class="panel"><h3>${en?"Sources":"Источники"}</h3><div id="channels"></div><p class="muted">${en?"Search covers the past 30 days. Counts show matches before deduplication.":"Поиск за последние 30 дней. Число рядом с источником — количество совпадений до удаления дублей."}</p></section></aside></div>
<footer>${en?"Scores indicate reading priority. They do not measure AI intelligence. Bookmarks are stored in this browser.":"Баллы показывают, что стоит прочитать в первую очередь. Они не измеряют уровень интеллекта ИИ. Закладки хранятся в этом браузере."}</footer>
</main><dialog id="modal"><button class="close" aria-label="${en?"Close":"Закрыть"}">✕</button><div id="body"></div></dialog></body></html>`
function app(api,engine,samples,chartModel,db){
 const $=s=>document.querySelector(s),E=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
 const paths={search:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7v.5"/>',mark:'<path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1z"/>',update:'<path d="M20 10a8.5 8.5 0 0 0-14-4L3 9m0-6v6h6m-5 5a8.5 8.5 0 0 0 14 4l3-3m0 6v-6h-6"/>'}
 const icon=k=>'<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.9">'+paths[k]+'</svg>'
 $('#how').insertAdjacentHTML('afterbegin',icon('info'));$('.search').insertAdjacentHTML('afterbegin',icon('search'))
 const radar=$('.art')
 let art='<defs><radialGradient id="g"><stop stop-color="#6dceff" stop-opacity=".35"/><stop offset="1" stop-color="#3c61e8" stop-opacity="0"/></radialGradient><linearGradient id="s" x2="1" y2="0.7"><stop stop-color="#65fff3" stop-opacity="0"/><stop offset="1" stop-color="#65fff3" stop-opacity=".3"/></linearGradient><pattern id="dots" width="15" height="15" patternUnits="userSpaceOnUse"><circle r="1" cx="2" cy="2" fill="#c1dfff" opacity=".25"/></pattern></defs><path fill="url(#dots)" d="M0 0h620v230H0z"/><circle cx="407" cy="124" r="250" fill="url(#g)"/>'
 for(let a=0;a<14;a++)art+='<circle cx="407" cy="124" r="'+(a*22+17)+'" fill="none" stroke="#98d7ff" stroke-width="'+(a%3===0?1.4:.7)+'" opacity="'+(a%3===0?.45:.23)+'"/>'
 for(let a=0;a<24;a++)art+='<path transform="rotate('+a*15+' 407 124)" stroke="#c7e3ff" opacity=".18" d="M407 124h280"/>'
 art+='<path fill="url(#s)" d="M407 124 L476 -144 A275 275 0 0 1 656 7Z"/><path stroke="#66fce1" stroke-width="1.6" d="M407 124L656 7"/>'
 for(let [x,y,r] of [[407,124,5],[300,65,4],[277,192,3],[483,89,5],[527,149,3],[547,58,4],[363,194,3],[185,108,3],[468,215,3],[376,39,2]])art+='<circle fill="#54e9ff" opacity=".16" cx="'+x+'" cy="'+y+'" r="'+r*4+'"/><circle fill="#6affeb" cx="'+x+'" cy="'+y+'" r="'+r+'"/><circle fill="#ffffff" cx="'+x+'" cy="'+y+'" r="'+r*.6+'"/>'
 radar.innerHTML=art
 const demo=document.documentElement.hasAttribute('data-demo')
 const en=document.documentElement.lang==='en'
 const localText=(english,russian)=>en?english:russian
 const locale=localText('en-US','ru-RU')
 const requested=new URLSearchParams(location.search).get('lang')
 try{
  if(requested==='ru'||requested==='en')localStorage.setItem('orbitaPublicLanguage',requested)
  else if(localStorage.getItem('orbitaPublicLanguage')==='ru'){location.replace(demo?'./ru.html?lang=ru':'?lang=ru');return}
 }catch{}
 const phrases=[["Модель обрабатывает до миллиона пар оснований за раз. В 25 из 26 тестов на предсказание эффектов вариантов ДНК она сравнялась с лучшими моделями или обошла их. Это может помочь при выборе гипотез для лабораторной проверки.","The model processes up to a million base pairs at once. It matched or exceeded the leading models on 25 of 26 tests of DNA variant effects. These predictions can help researchers select hypotheses for lab testing."],["Несколько ИИ-агентов предложили кандидатов для трёх классов материалов. При слепом сравнении с другими моделями система получила более высокие оценки за новизну. Синтез материалов требует отдельной проверки.","Multiple AI agents proposed candidates for three classes of materials. In a blind comparison, reviewers rated them higher for novelty. Synthesis still needs separate validation."],["В январе ведомство BIS объявило об индивидуальном рассмотрении заявок при соблюдении условий безопасности. Возможный эффект — изменение доступности вычислений для исследовательских центров.","In January, BIS announced case-by-case reviews subject to security conditions. The change could affect access to computing resources for research centers."],["В пилотном испытании на линии Mercedes-Benz разработчики Gemini Robotics сообщили об успехе в 96% попыток взять и упаковать деталь. Результат относится к этому испытанию.","In a pilot on a Mercedes-Benz production line, the Gemini Robotics team reported a 96% success rate for picking and packing parts. The figure applies to that trial."],["Агент генерировал алгоритмы поиска комбинаторных конструкций. Для R(4, 16) нижняя граница выросла со 170 до 174. Авторы сопоставили метод с известными решениями.","The agent generated search algorithms for combinatorial structures. The lower bound for R(4, 16) rose from 170 to 174. The authors compared the method with existing solutions."],["Инициатива включает поддержку биопроизводства и упрощение процедур клинических исследований. В карточке отражена стадия предложения на дату публикации.","The proposal includes support for biomanufacturing and simpler clinical trial procedures. The record reflects its status at publication."],["По данным авторов, при работе используются 3 из 80 миллиардов параметров. Открытые веса позволяют исследовать подход к снижению вычислительных затрат.","The authors report that 3 billion of 80 billion parameters are active during inference. Open weights let researchers study how to reduce computing costs."],["Правительство представило пакет до 2 млрд фунтов на исследования, кадры и закупки. Объявленный предел финансирования не равен фактическим расходам.","The government outlined up to £2 billion for research, training and procurement. The announced ceiling does not establish actual spending."],["Предварительный вывод по аннотации. Полный текст и независимость авторов не проверялись.","Preliminary assessment of the abstract. The full text and author independence have not been verified."],["В описании есть признаки проверки. Посмотрите, кто её проводил и как отбирались примеры.","The abstract mentions validation. Check who conducted it and how examples were selected."],["Проверьте, для каких стран и организаций меняются условия поставок и выдачи лицензий.","Check which countries and organizations face changes to supply and licensing."],["Проверьте, меняется ли доступ научных групп к партнёрам, оборудованию или данным.","Check whether research teams gain or lose access to partners, equipment or data."],["По доступному описанию трудно оценить надёжность. Для вывода нужна полная работа.","The description offers limited evidence. Review the full paper to assess reliability."],["Уточните стадию принятия, дату вступления в силу и исключения для исследований.","Check the status, effective date and research exemptions."],["Сравните заявленный бюджет с выделенными средствами и проверьте сроки выплат.","Compare announced budgets with committed funds and payment schedules."],["Есть сравнение методов. Проверьте, одинаковыми ли были условия тестирования.","The authors compare methods. Check that test conditions were comparable."],["Есть прямой признак невоспроизводимости. Нужна проверка по первоисточнику.","The abstract indicates a failed replication. Check the original paper."],["Не хватает сочетания явного улучшения, проверки и численного результата.","The abstract lacks a clear combination of improvement, validation and numerical results."],["Предварительно по заголовку. Для разных стран эффект может различаться.","Preliminary assessment based on the headline. The impact may vary by country."],["Выявлено отрицание или неоднозначный результат. Прирост не начислен.","Negative or ambiguous findings detected. No gain added."],["США пересмотрели правила экспорта ускорителей H200 и MI325X в Китай","US revises rules for exporting H200 and MI325X accelerators to China"],["Робот Apollo 2 освоил сортировку деталей на производственной линии","Apollo 2 learned to sort parts on a production line"],["Великобритания объявила о поддержке квантовых технологий","UK announces support for quantum technology"],["предсказывает, как изменения ДНК влияют на работу генов","predicts how DNA changes affect gene activity"],["стоимость экспериментов и сроки проверки результатов","experiment costs and validation timelines"],["активирует только часть модели при генерации кода","activates only part of the model for code generation"],["объём и длительность исследовательских программ","research program scope and duration"],["Команда агентов Claude · создание компилятора C","Claude agent team · building a C compiler"],["улучшил нижние границы для девяти чисел Рамсея","improved lower bounds for nine Ramsey numbers"],["Еврокомиссия предложила закон о биотехнологиях","European Commission proposes a biotechnology law"],["Автоматический выбор модели методом роя частиц","Automatic model selection with particle swarm optimization"],["Упоминание практической или строгой проверки","Evidence of practical or rigorous validation"],["Поиск архитектур с обучением с подкреплением","Architecture search with reinforcement learning"],["поставки компонентов и испытания прототипов","component supply and prototype testing"],["Изменения правил поставок могут повлиять на","Changes to supply rules may affect"],["Обучение вертолёта фигурам высшего пилотажа","Teaching a helicopter aerobatics"],["Байесовская оптимизация параметров обучения","Bayesian optimization of training parameters"],["доступ к вычислениям и совместным проектам","computing access and joint projects"],["доступ к лабораториям и опытным установкам","access to labs and experimental equipment"],["Мобильные роботы в химической лаборатории","Mobile robots in a chemistry lab"],["Условия сотрудничества могут повлиять на","Collaboration terms may affect"],["Компоновка микросхем с помощью нейросети","Neural chip floorplanning"],["Гипотеза Эрдёша о единичных расстояниях","Erdős unit distance problem"],["алгоритм оптимизации для обучения сетей","optimization algorithm for neural networks"],["Нет отдельного результата для расчёта.","No individual result to include."],["стоимость и сроки поставок ускорителей","accelerator costs and delivery times"],["Модели, оценивающие собственные ответы","Models evaluating their own answers"],["ищет материалы с заданными свойствами","searches for materials with target properties"],["Антибактериальная активность галицина","Antibacterial activity of halicin"],["Можно учесть вручную после проверки.","You can include this after manual review."],["Изменение бюджетов может повлиять на","Budget changes may affect"],["Предотвращение неустойчивости плазмы","Preventing plasma instabilities"],["автоматизация научных экспериментов","automating scientific experiments"],["выбор алгоритмов и обработки данных","algorithm and preprocessing selection"],["помощь инженерам в отладке обучения","helping engineers debug training"],["Направление влияния не определено.","The direction of the impact is unclear."],["Несколько задач или наборов данных","Multiple tasks or datasets"],["Признаки открытого кода или данных","Evidence of open code or data"],["Новые требования могут повлиять на","New requirements may affect"],["Поиск материалов в научных текстах","Materials discovery in scientific texts"],["перенос архитектур на новые данные","transferring architectures to new data"],["Иллюстрация вне текущего расчёта.","Example excluded from the current calculation."],["Для вывода недостаточно сведений.","There is too little evidence to assess the result."],["Есть сумма или численный ориентир","Monetary amount or target provided"],["сроки обучения и доступ к моделям","training timelines and model access"],["Светящиеся органические материалы","Light-emitting organic materials"],["синтез программ с шумными данными","program synthesis from noisy data"],["дифференцируемый поиск архитектур","differentiable architecture search"],["Проект или неоднозначный статус.","Proposal or unclear status."],["Источник государственного органа","Government source"],["Численные результаты или масштаб","Quantitative results or scale"],["Прогноз при раке молочной железы","Breast cancer prognosis"],["Классификация кожных образований","Skin lesion classification"],["Планирование химического синтеза","Chemical synthesis planning"],["Требуется официальный источник.","An official source is required."],["Ловкость роботизированной кисти","Robotic hand dexterity"],["Автоматический вклад исключён.","Excluded from automatic scoring."],["Поиск формальных доказательств","Formal proof search"],["Электронная структура вещества","Electronic structure of matter"],["Изучение правил написания кода","Learning code conventions"],["Формальный поиск доказательств","Formal proof search"],["Более 200 млн структур белков","Over 200 million protein structures"],["исправление дефектов программ","software bug fixes"],["создание обучающих инструкций","generating training instructions"],["Упомянута конкретная отрасль","Specific sector named"],["Сравнение с другими методами","Comparison with other methods"],["Выбор лемм для доказательств","Selecting lemmas for proofs"],["Умножение комплексных матриц","Complex matrix multiplication"],["Связывание молекул с белками","Molecular binding to proteins"],["выбор и настройка алгоритмов","algorithm selection and tuning"],["Белки с заданными участками","Proteins with specified regions"],["Квантовая задача многих тел","Quantum many-body problem"],["синтез программ по примерам","program synthesis from examples"],["спортивное программирование","competitive programming"],["обучение через игру с собой","learning through self-play"],["решение задач в репозитории","resolving repository issues"],["Цена и энергоэффективность","Cost and energy efficiency"],["Распознавание голосов птиц","Bird call recognition"],["Нарушения сердечного ритма","Heart rhythm disorders"],["Маммография в двух странах","Mammography in two countries"],["Повторные подземные толчки","Aftershocks"],["Поиск планет в данных TESS","Planet searches in TESS data"],["Материал для аккумуляторов","Battery materials"],["перевод кода между языками","code translation across languages"],["Внутренние контакты белка","Protein contacts"],["Диабетическая ретинопатия","Diabetic retinopathy"],["Красное смещение галактик","Galaxy redshift"],["Поиск частиц в коллайдере","Collider particle searches"],["Срок службы аккумуляторов","Battery lifespan"],["Кубик Рубика в одной руке","Solving a Rubik’s Cube one-handed"],["поиск алгоритмов обучения","learning algorithm discovery"],["ускорение обучения Gemini","accelerating Gemini training"],["Стадия по типу документа","Stage of the decision"],["Животные на фотоловушках","Wildlife in camera traps"],["Осадки на ближайшие часы","Short-term precipitation"],["Состязательные нейросети","Generative adversarial networks"],["ОАЭ и Саудовская Аравия","UAE and Saudi Arabia"],["Проверки и опровержения","Replication and corrections"],["Решение не подтверждено","Decision unconfirmed"],["Указан механизм влияния","Impact mechanism identified"],["Автономные исследования","Autonomous research"],["Архив телескопа «Хаббл»","Hubble telescope archive"],["Древнегреческие надписи","Ancient Greek inscriptions"],["Энергия и производство","Power and manufacturing"],["Цитирования в каталоге","Citations in the index"],["Коллективная работа ИИ","Multi-agent collaboration"],["Сплавы с памятью формы","Shape-memory alloys"],["Экзопланета Kepler-90i","Exoplanet Kepler-90i"],["Олимпиадная математика","Olympiad mathematics"],["Золотой уровень на IMO","Gold medal performance at the IMO"],["Нет резервных записей","No fallback records"],["Надёжность и проверка","Reliability and validation"],["Великая теорема Ферма","Fermat’s last theorem"],["Морские млекопитающие","Marine mammals"],["и пропущенные опухоли","and missed tumors"],["настройка компилятора","compiler tuning"],["Свиток из Геркуланума","Herculaneum scroll"],["СМИ · наука и биотех","News · science and biotech"],["Япония и Южная Корея","Japan and South Korea"],["Неудачная репликация","Failed replication"],["Доступ к технологиям","Technology access"],["Условия исследований","Research conditions"],["Заболевания сетчатки","Retinal diseases"],["и нагрузка на врачей","and clinical workload"],["Экстремальная погода","Extreme weather"],["Слабые землетрясения","Small earthquakes"],["Регуляторы · Европа","Regulators · Europe"],["Заявлена репликация","Reported replication"],["Биология и медицина","Biology and medicine"],["Наука и образование","Science and education"],["Улучшение самого ИИ","AI improving AI"],["Логика и математика","Logic and mathematics"],["поиск доказательств","proof search"],["Девять чисел Рамсея","Nine Ramsey numbers"],["Свойства соединений","Compound properties"],["Наводнения на реках","River flooding"],["Тропические циклоны","Tropical cyclones"],["Отзыв или поправка","Retraction or correction"],["Признаки улучшения","Reported improvement"],["Физика и материалы","Physics and materials"],["Отчёт разработчика","Developer report"],["Звёзды и галактики","Stars and galaxies"],["Управление плазмой","Plasma control"],["генерация программ","program generation"],["Регуляторы · Азия","Regulators · Asia"],["Нет подтверждения","Unconfirmed"],["Чипы и вычисления","Chips and computing"],["Память и обучение","Memory and continual learning"],["Вспышки на Солнце","Solar flares"],["Рассеяние глюонов","Gluon scattering"],["Латинские надписи","Latin inscriptions"],["программирование","programming"],["поиск архитектур","architecture search"],["СМИ · чипы и ИИ","News · AI chips"],["Китай и Тайвань","China and Taiwan"],["ЕС и Нидерланды","EU and the Netherlands"],["Индия и Израиль","India and Israel"],["Исследования ИИ","AI research"],["Энергия молекул","Molecular energy"],["Кристаллы GNoME","GNoME crystals"],["анализ программ","program analysis"],["дополнение кода","code completion"],["Публикация СМИ","News coverage"],["Нужна проверка","Needs review"],["Обзор или план","Review or protocol"],["Финансирование","Funding"],["Сотрудничество","Collaboration"],["Отчёт компании","Company report"],["Тип публикации","Publication type"],["Алгоритмы и ПО","Algorithms and software"],["Деление клеток","Cell division"],["геоглифа Наски","Nazca geoglyphs"],["Нет аннотации","Missing abstract"],["Робототехника","Robotics"],["Регулирование","Regulation"],["Сообщение СМИ","Media report"],["Упаковка сфер","Sphere packing"],["Еврокомиссия","European Commission"],["Теория узлов","Knot theory"],["Пресс-релиз","Press release"],["Конференция","Conference"],["Уведомление","Notice"],["Ограничение","Restriction"],["Модели и ПО","Models and software"],["Рентосертиб","Rentosertib"],["экзопланета","exoplanet"],["рассуждения","reasoning"],["Публикация","Publication"],["Обсуждение","Consultation"],["Для чтения","For review"],["Математика","Mathematics"],["финал ICPC","ICPC finals"],["Игры Atari","Atari games"],["Сообщение","Announcement"],["Поддержка","Support"],["Эль-Ниньо","El Niño"],["Препринт","Preprint"],["Документ","Document"],["Правило","Rule"],["шахматы","chess"],["Россия","Russia"],["Журнал","Journal"],["Проект","Proposal"],["Архив","Archive"],["США","US"],["СМИ","News"]]
 const dictionary=new Map(phrases)
 const expression=new RegExp(phrases.map(([ru])=>ru.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|'),'g')
 const tr=v=>en&&v?String(v).replace(expression,match=>dictionary.get(match)):v
 // Keep the original record and source type when ranking, bookmarking or rescoring.
 const archiveByLink=new Map(samples.map(v=>[v.link,v]))
 const display=r=>en?{...r,...(r.sample?{title:tr(r.title),abstract:tr(r.abstract)}:{}),source:tr(r.source),label:tr(r.label),reason:tr(r.reason),effect:tr(r.effect),note:tr(r.note),parts:r.parts.map(p=>({...p,label:tr(p.label)}))}:r
 const names=api.names.map(tr),load=api.load,areas=engine.areas.map(tr),analyze=engine.analyze
 const rank=rows=>engine.rank(rows.map(r=>r.sample?archiveByLink.get(r.link)||r:r)).map(display)

 const colors=['#5943be','#087264','#174cc5','#ad540f','#066b94','#7f44b2','#475581'],bg=['#f1edff','#e0f7f1','#e7efff','#fff0df','#e2f4fd','#f6eafe','#eaf0f8']
 const day=d=>new Date(d+'T12:00:00').toLocaleDateString(locale,{day:'numeric',month:'short',year:'numeric'})
 const ts=d=>new Date(d).toLocaleString(locale,{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'})
 function get(k,fallback){try{return JSON.parse(localStorage.getItem('orbitaPublic2_'+k))??fallback}catch{return fallback}}
 let storageError=false
 function put(k,v){try{localStorage.setItem('orbitaPublic2_'+k,JSON.stringify(v))}catch{storageError=true}}
 let tab=3,n=10,busy=false,done=0,cache=get('data',{}),saved=get('saved',[]),failed=get('failed',[]),tried=get('tried',false),visible=[],opened=null,filterSource=-1
 const interested=i=>tab===3||tab===2||(tab===0?api.scientific(i):!api.scientific(i))
 const different=()=>!!$('#query').value||$('#area').value!=='-1'||$('#sort').value==='fresh'||filterSource!==-1
 const showSaved=link=>saved.some(r=>r.link===link)
 const list=()=>tab===2?saved:rank(names.flatMap((_,i)=>interested(i)&&cache[i]?cache[i].rows:[]))
 function initial(){return tab===3?!Object.keys(cache).length:tab<2&&!names.some((_,i)=>interested(i)&&cache[i]?.rows.length)&&!names.some((_,i)=>interested(i)&&cache[i]&&!failed.includes(i))}
 $('#area').innerHTML=[localText('All fields','Все направления'),...areas].map((s,i)=>'<option value="'+(i-1)+'">'+s+'</option>').join('')
 function score(r){return '<div class="score" style="--ink:'+(r.score>=65?'#007b6b':r.score>=40?'#305bda':'#5a6e8d')+';--pct:'+r.score+'%">'+r.score+localText('<span>of 100</span></div>','<span>из 100</span></div>')}
 const tag=r=>'<span class="tag" style="--fg:'+colors[r.area]+';--bg:'+bg[r.area]+'">'+E(areas[r.area])+'</span>'
 const clean=r=>{if(r.sample&&archiveByLink.has(r.link))return archiveByLink.get(r.link);const {parts,note,effect,score,...rest}=r;return rest}
 const m=chartModel(),base=m.defaults,fields=['level','pace','autonomy','cycle']
 m.names=m.names.map(tr)
 if(en)db.legacy=db.legacy.map(([year,field,title,...rest])=>[year,field,tr(title),...rest])
 const titles=[localText('Overall index','Общий индекс'),localText('Growth rate','Темп развития'),localText('Self-improvement','Саморазвитие'),localText('Singularity','Сингулярность')]
 const heads=[localText('Global AI progress','Мировое развитие ИИ'),localText('Annual index growth','Годовой прирост индекса'),localText('AI involvement in AI research','Участие ИИ в разработке ИИ'),localText('Research cycle speed','Скорость исследовательского цикла')]
 const units=[localText('Index points · 2026 = 100','Пункты индекса · 2026 год = 100'),localText('Index points per year','Пункты индекса за год'),localText('Estimated share of automated research tasks, %','Модельная доля автоматизированных операций, %'),localText('Cycles completed in the same time · 2026 = 1×','Число циклов за то же время · 2026 год = 1×')]
 const scenarios=[localText('Constrained','С ограничениями'),localText('Baseline','Базовый'),localText('Accelerated','Ускоренный')]
 const num=(n,d=1)=>n==null?'—':n.toLocaleString(locale,{minimumFractionDigits:d,maximumFractionDigits:d})
 const fmt=(n,k=mode)=>n==null?'—':num(n,k===3?2:1)+['','',localText('%',' %'),'×'][k]
 const signed=(n,d=2)=>(n>0?'+':'')+num(n,d)
 const opt=(v,t,val)=>'<option value="'+v+'" '+(val===v?'selected':'')+'>'+E(t)+'</option>'
 const link=(url,t)=>'<a href="'+E(/^https:\/\//i.test(url)?url:'#')+'" target="_blank" rel="noreferrer">'+E(t)+'</a>'
 let mode=0,picked=2040,zoom=false,config=get('v2cfg',base),review=get('v2review',{}),versions=get('v2log',[]),past=null,model,sig,c,delta,plotArea,records
 for(const item of document.querySelectorAll('.lang a'))item.onclick=()=>{
  try{sessionStorage.setItem('orbitaPublicView',JSON.stringify({mode,picked,zoom,tab}))}catch{}
 }
 try{
  const view=JSON.parse(sessionStorage.getItem('orbitaPublicView'))
  if(view&&[0,1,2,3].includes(view.mode)&&[0,1,2,3].includes(view.tab)&&Number.isInteger(view.picked)){
   mode=view.mode;tab=view.tab;picked=view.picked;zoom=!!view.zoom
  }
  sessionStorage.removeItem('orbitaPublicView')
 }catch{}
 const identity=r=>(r.doi||r.link).toLowerCase()
 function reviewed(r){
  const code=review[identity(r)]
  if(code==null||r.withdrawn||r.sample)return r
  return {...r,direction:code,strength:r.score/100,label:[localText('Negative','Отрицательное'),localText('Excluded','Исключено'),localText('Positive','Положительное')][code+1]+localText(' · manual',' · вручную'),reason:localText('You set the impact for this item.','Указано вами для этого материала.')}
 }
 function freshSignals(){
  return m.signals(rank(Object.values(cache).flatMap(v=>v.rows)).map(reviewed),config,new Date().toISOString().slice(0,10))
 }
 const zero={science:0,political:0},end=s=>m.simulate(db,c,s).paths[1].at(-1).level
 function saveVersion(){
  const {science,political,inputs}=freshSignals()
  const events=inputs.slice(0,100).map(({r,m})=>[r.title.slice(0,170),r.link.slice(0,750),m,r.field,r.policy])
  versions=[{at:Date.now(),config,science,political,events,count:inputs.length,channels:Object.keys(cache).length-failed.filter(i=>cache[i]).length},...versions].slice(0,16)
  put('v2log',versions)
 }
 function change(next,record=true){
  config=next;past=null;put('v2cfg',config)
  if(record)saveVersion()
  render()
 }
 const blue='#285ce2',green='#008873',purple='#8050c3',orange='#c26714',palette=['#ae4561',green,'#3a59c9']
 function spark(p,k){
  let vs=p.map(q=>q[fields[k]]).filter(v=>v!=null),min=Math.min(...vs),range=Math.max(...vs)-min||1
  let pts=vs.map((v,i)=>(i*96/(vs.length-1)+2).toFixed(2)+','+(34-30*(v-min)/range).toFixed(2)).join(' ')
  return '<svg viewBox="0 0 100 38" aria-hidden="true"><polygon fill="#b2e6df" opacity=".52" points="2,36 '+pts+' 98,36"/><polyline points="'+pts+'" stroke="'+green+'" stroke-width="2.8" stroke-linejoin="round" fill="none"/></svg>'
 }
 function plotState(){
  c=past?.config||config;sig=past||freshSignals();model=m.simulate(db,c,sig)
  const p=model.paths[1],last=p.at(-1)
  delta=last.level-end(zero)
  $('#tiles').innerHTML=titles.map((title,k)=>'<button data-mode="'+k+'" aria-pressed="'+(mode===k)+'"><strong>'+title+'</strong><span class="row"><b>'+fmt(last[fields[k]],k)+'</b>'+spark(p,k)+'</span><small>'+(k===3?localText('Cycle speed','Скорость цикла'):localText('Baseline','Сценарий'))+' · 2040'+(k===1?localText(' · pts/yr',' · п./год'):'')+'</small></button>').join('')
  $('#live').checked=!demo&&c.live;$('#live').disabled=demo||!!past
  const count=past?past.count:sig.inputs.length
  $('#impactSummary').innerHTML=(!past&&reserveNote()?'<small>'+E(reserveNote())+'</small><br>':'')+(past?localText('<b>Snapshot from ','<b>Снимок от ')+ts(past.at)+localText('</b> <button class="action" id="now">Back to current</button><br>','</b> <button class="action" id="now">К текущему расчёту</button><br>'):'')+(count?localText('Directional signals over 30 days — ','Событий за 30 дней с направлением влияния — ')+count+'. '+(c.live?localText('Change in the 2040 baseline index <b>','Изменение базового индекса к 2040 году <b>')+signed(delta)+localText(' pts</b>',' п.</b>'):localText('Feed excluded from the calculation.','Лента выключена для расчёта.')):(tried||past?localText('No recent events with a clear direction of impact.','Нет свежих событий с определённым направлением влияния.'):localText('Select Refresh to search 19 channels over the past 30 days. Until then, the model runs without feed data.','Нажмите «Обновить» для поиска по 19 каналам за 30 дней. До обновления расчёт идёт без новостей.')))
  if(demo){
   $('#live').parentElement.hidden=true
   $('#impact').hidden=true
   if(!past)$('#impactSummary').textContent=localText('This demo uses a fixed research snapshot. Run the Node.js version to search 19 channels and include recent events.','Демо использует фиксированную подборку. Запустите версию Node.js для поиска по 19 каналам и учёта новых событий.')
  }
  if(past)$('#now').onclick=()=>{past=null;render()}
  $('#scope').textContent=localText('136 selected results and annual OpenAlex publication counts across 12 fields. The catalog includes ','136 отобранных результатов и годовые объёмы публикаций OpenAlex по 12 темам. В каталоге ещё ')+num(db.total,0)+localText(' additional papers for reviewing coverage.',' работ для проверки охвата.')
  $('#metric').textContent=heads[mode];$('#units').textContent=units[mode]
  $('#full').setAttribute('aria-pressed',!zoom);$('#ahead').setAttribute('aria-pressed',zoom)
  const key=(t,col,style='solid')=>'<span><i style="border-top-color:'+col+';border-top-style:'+style+'"></i>'+t+'</span>'
  $('#keys').innerHTML=key(mode<2?localText('History','История'):localText('2026 reference','Ориентир 2026'),blue)+scenarios.map((name,i)=>key(name,palette[i],i===1?'solid':'dashed')).join('')+(mode===0&&c.lead?key(localText('Internal models · +','Закрытые модели · +')+c.lead+localText(' mo.',' мес.'),orange,'dotted'):'')+(mode===3?key(localText('Fixed AI share','Доля ИИ неизменна'),purple,'dotted')+key(localText('Threshold ','Порог ')+fmt(c.threshold,3),orange,'dotted'):'')
  $('#milestones').hidden=mode!==3
  if(mode===3){
   const extended=m.simulate(db,c,sig,16,74)
   const within=model.dates,after=extended.dates
   const summary=scenarios.map((name,i)=>'<div style="--accent:'+palette[i]+'"><b>'+name+'</b><strong>'+(within[i]||localText('Not by 2040','До 2040 нет'))+'</strong><small>'+fmt(model.paths[i].at(-1).autonomy,2)+' · '+fmt(model.paths[i].at(-1).cycle,3)+localText(' in 2040',' в 2040')+'</small></div>').join('')
   const ext=scenarios.map((name,i)=>'<div class="row point"><span>'+name+'</span><b>'+(after[i]||localText('Not by 2100','До 2100 нет'))+'</b></div>').join('')
   $('#milestones').innerHTML='<h3>'+localText('Second qualifying year','Второй год выполнения условий')+'</h3><div class="compare">'+summary+'</div><details><summary>'+localText('Explore beyond 2040','Продлить расчёт за 2040 год')+'</summary><p>'+localText('This extrapolation holds today’s assumptions through 2100. It illustrates how the threshold behaves over time. Distant dates are highly uncertain.','Здесь текущие допущения сохранены до 2100 года. Продление показывает, как ведёт себя порог. Дальние даты крайне ненадёжны.')+'</p>'+ext+'</details>'
  }
  const notes=[
   localText('The index uses an open-ended scale with 2026 set to 100 points. ','100 пунктов — уровень 2026 года на условной шкале без потолка. ')+(c.lead?localText('The dotted orange line assumes an advantage for internal models. There is no data beyond 2040 to shift into the final year.','Пунктир показывает гипотезу об опережении закрытых моделей. Данных для переноса за 2040 год нет.'):localText('The assumed lead for internal models is off.','Гипотеза об опережении закрытых моделей выключена.')),
   localText('Growth is the difference between consecutive years. There is no prior observation for 2010. The cumulative index can still rise when growth slows.','Темп равен разнице между соседними годами. Для 2010 года нет предыдущей точки. Накопительный индекс может расти и при замедлении прогресса.'),
   localText('Share of AI research tasks that AI can perform. The starting value of ','Доля операций в исследованиях ИИ, которые может выполнить сам ИИ. Стартовые ')+fmt(c.auto,2)+localText(' is an assumption. Comparable historical global figures are unavailable.',' — допущение. Сопоставимой мировой статистики за прошлые годы в базе нет.'),
   localText('The date of the singularity is unknown. The model flags the second of two consecutive years with AI involvement ≥ 50% and cycle speed ≥ ','Дата сингулярности неизвестна. Условный сигнал возникает, когда два года подряд доля ИИ ≥ 50 %, а скорость ≥ ')+fmt(c.threshold,3)+'.'
  ]
  $('#insight').textContent=notes[mode]+localText(' Shading shows the range of scenarios without assigning probabilities.',' Заливка показывает варианты расчёта без оценки вероятности.')+(c.shock?localText(' Resource change from ',' Изменение ресурсов с ')+c.when+localText(' of ',' года на ')+signed(c.shock,0)+' %.':'')
  $('#yr').innerHTML=p.slice(zoom?16:0).map(r=>opt(r.year,r.year,picked)).join('')
  selectYear(picked)
 }
 function selectYear(year){
  const lo=zoom?2026:2010
  picked=Math.max(lo,Math.min(2040,Math.round(year)))
  const svg=$('#canvas'),field=fields[mode],paths=model.paths,mid=paths[1],index=picked-2010
  const v=mid[index][field],extra=m.shifted(mid,field,picked,c.lead)
  $('#yr').value=picked
  const box=(t,n,color=blue)=>'<span style="--accent:'+color+'">'+t+'<b>'+fmt(n)+'</b></span>'
  $('#readout').innerHTML=v==null?localText('<span>No comparable data for this year</span>','<span>Сопоставимых данных за этот год нет</span>'):picked<=2026?box(mode<2?localText('History','История'):localText('Reference','Ориентир'),v):[0,1,2].map(i=>box(scenarios[i],paths[i][index][field],palette[i])).join('')
  if(mode===0&&c.lead&&extra!=null)$('#readout').innerHTML+=box(localText('Internal','Закрытые'),extra,orange)
  if(mode===3&&picked>=2026)$('#readout').innerHTML+=box(localText('Fixed AI share','Без роста доли ИИ'),mid[index].without,purple)
  svg.setAttribute('aria-valuemin',lo);svg.setAttribute('aria-valuenow',picked);svg.setAttribute('aria-valuetext',picked+' · '+fmt(v))
  const W=svg.clientWidth,H=svg.clientHeight
  if(!W)return
  const start=lo-2010,L=W<480?40:53,R=W-21,T=29,B=H-36,gap=(R-L)/(30-start)
  plotArea={L,gap,lo}
  const high=Math.max(...paths.flatMap(p=>p.slice(start).map(q=>q[field]||0)),mode===3?Math.max(c.threshold,...mid.slice(16).map(r=>r.without)):0)
  const unit=10**Math.floor(Math.log10(high/5)),step=[1,1.1,1.2,1.4,1.5,1.6,1.8,2,2.5,3,4,5,6,7,8,9,10].find(n=>n*unit>=high/5)*unit
  const max=mode===2?100:5*step
  const X=i=>L+(i-start)*gap,Y=n=>B-(B-T)*n/max
  const txt=(x,y,t,color='#566e8d',anchor='middle')=>'<text x="'+x+'" y="'+y+'" fill="'+color+'" text-anchor="'+anchor+'" font-size="'+(W<480?11:12)+'">'+t+'</text>'
  const line=(x,y,u,v,color,dash='')=>'<line x1="'+x+'" y1="'+y+'" x2="'+u+'" y2="'+v+'" stroke="'+color+'" stroke-dasharray="'+dash+'"/>'
  const path=(arr,color,dash='',width=3)=>'<polyline fill="none" stroke="'+color+'" stroke-width="'+width+'" stroke-dasharray="'+dash+'" stroke-linecap="round" stroke-linejoin="round" points="'+arr.join(' ')+'"/>'
  const seq=(p,a,b,f=field)=>p.map((r,i)=>i<a||i>b||r[f]==null?null:X(i)+','+Y(r[f])).filter(Boolean)
  const dot=(i,n,color,r=5)=>'<circle cx="'+X(i)+'" cy="'+Y(n)+'" r="'+r+'" fill="'+color+'" stroke="#fff" stroke-width="2"/>'
  let g='<rect x="'+X(16)+'" y="'+T+'" width="'+(R-X(16))+'" height="'+(B-T)+'" fill="#f3fbfa"/>'
  for(let j=0;j<=5;j++){
   let n=Number((max*j/5).toFixed(3))
   g+=line(L,Y(n),R,Y(n),'#d9e3f0',j?'4 4':'')+txt(L-7,Y(n)+4,num(n,Number.isInteger(n)?0:2),'#586e88','end')
  }
  const every=[1,2,3,4,5,7,10,14].find(n=>gap*n>=39)||14
  for(let i=start;i<=30;i++){
   g+=line(X(i),B,X(i),B+5,'#a8b7cf')
   if(i===30||((i-start)%every===0&&(30-i)*gap>=35))g+=txt(X(i),B+22,i+2010)
  }
  if(!zoom)g+=txt((L+X(16))/2,17,mode>=2?localText('No data','Нет данных'):localText('History','История'))+line(X(16),T,X(16),B,'#8fa8c8','4 4')
  g+=txt((X(16)+R)/2,17,localText('Scenarios','Сценарии'),'#087364')
  const bounds=fn=>seq(mid.map((r,i)=>({[field]:fn(...paths.map(p=>p[i][field]))})),16,30)
  const highLine=bounds(Math.max),lowLine=bounds(Math.min)
  g+='<polygon fill="#a4e4d8" opacity=".42" points="'+highLine.concat([...lowLine].reverse()).join(' ')+'"/>'
  for(const i of [0,2])g+=path(seq(paths[i],16,30),palette[i],i===0?'6 4':'9 4',2.3)
  if(mode===3)g+=line(X(16),Y(c.threshold),R,Y(c.threshold),orange,'3 4')+path(seq(mid,16,30,'without'),purple,'2 5',2)
  g+=path(seq(mid,start,16),blue)+path(seq(mid,16,30),green)
  if(mode===0&&c.lead)g+=path(seq(mid.map(r=>({level:m.shifted(mid,field,r.year,c.lead)})),16,29),orange,'2 4',2.2)
  mid.forEach((r,i)=>{if(i>=start&&r[field]!=null)g+=dot(i,r[field],i>16?green:blue,i===16?5:gap>14?3:2.5)})
  if(mode===3&&model.dates[1]){
   let i=model.dates[1]-2010
   g+=dot(i,mid[i].cycle,orange,6)+txt(X(i),Y(mid[i].cycle)-13,model.dates[1],orange)
  }
  g+=line(X(index),T,X(index),B,'#3c5073','3 4')
  if(picked>2026)for(const i of [0,2])g+=dot(index,paths[i][index][field],palette[i],4.5)
  if(v!=null)g+=dot(index,v,picked>2026?green:blue,6)
  svg.innerHTML=g
 }
 $('#tiles').onclick=e=>{const b=e.target.closest('[data-mode]');if(!b)return;const previous=mode;mode=+b.dataset.mode;if(previous<2&&mode>=2)zoom=true;if(mode>=2&&picked<2026)picked=2026;plotState();$('#tiles button[aria-pressed=true]').focus({preventScroll:true})}
 $('#full').onclick=()=>{zoom=false;plotState()};$('#ahead').onclick=()=>{zoom=true;plotState()}
 $('#yr').onchange=e=>selectYear(+e.target.value)
 $('#canvas').onkeydown=e=>{let year=({ArrowLeft:picked-1,ArrowRight:picked+1,Home:2010,End:2040})[e.key];if(year){e.preventDefault();selectYear(year)}}
 function point(e){if(plotArea)selectYear(plotArea.lo+(e.clientX-$('#canvas').getBoundingClientRect().left-plotArea.L)/plotArea.gap)}
 $('#canvas').onpointerdown=point;$('#canvas').onpointermove=e=>{if(e.buttons)point(e)}
 new ResizeObserver(()=>{if(tab===3&&model)selectYear(picked)}).observe($('#canvas'))
 $('#live').onchange=e=>change({...config,live:e.target.checked})
 function table(headers,rows){
  return '<table><thead><tr>'+headers.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr class="'+(r[0]===picked?'accent':'')+'">'+r.map(v=>'<td>'+E(v)+'</td>').join('')+'</tr>').join('')+'</tbody></table>'
 }
 $('#table').onclick=()=>{
  const p=model.paths[1],key=fields[mode],show=mode===0&&c.lead||mode===3
  const cols=[localText('Year','Год'),localText('Cons.','Огран.'),localText('Base','База'),localText('Accel.','Ускор.')].concat(show?[mode?localText('Fixed','Фикс.'):localText('Int.','Закр.')]:[])
  const rows=p.map((r,i)=>[r.year,...model.paths.map(path=>r.year<2027&&path!==p?'—':fmt(path[i][key]))].concat(show?[fmt(mode?r.without:m.shifted(p,key,r.year,c.lead))]:[]))
  dialog('<h2>'+heads[mode]+'</h2><p>'+units[mode]+localText('. The scenarios share a starting series through 2026. A dash means there is no separate estimate.','. До 2027 года приведена общая отправная серия. Прочерк означает отсутствие отдельной оценки.')+(show?mode?localText(' “Fixed” keeps automation at the 2026 level.',' «Фикс.» — доля автоматизации на уровне 2026 года.'):localText(' “Int.” assumes a lead for internal models.',' «Закр.» — гипотеза о закрытых моделях.'):'')+localText('</p><button id="csv" class="action">Download all four series as CSV</button>','</p><button id="csv" class="action">Скачать четыре ряда в CSV</button>')+table(cols,rows))
  $('#csv').onclick=()=>{
   const rows=[[localText('Year','Год'),localText('Scenario','Сценарий'),localText('Index','Индекс'),localText('Growth','Прирост'),localText('Automation (%)','Автоматизация (%)'),localText('Cycles','Циклы'),localText('Cycles at fixed AI share','Циклы без роста доли ИИ'),localText('Internal model lead (index)','Гипотеза о закрытых моделях (индекс)')]]
   for(const [i,path] of model.paths.entries())for(const r of path){
    if(i!==1&&r.year<=2026)continue
    rows.push([r.year,r.year<=2026?localText('Reference series','Исходный ряд'):scenarios[i],...[...fields.map(k=>r[k]),r.without,i===1&&c.lead?m.shifted(p,'level',r.year,c.lead):null].map(v=>v==null?'':v.toFixed(4).replace('.',localText('.',',')))])
   }
   const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+rows.map(r=>r.join(localText(',',';'))).join('\r\n')],{type:'text/csv;charset=utf-8'}));a.download='Orbita-2.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
  }
 }
 const knobs=[
 ['auto',localText('AI involvement in 2026, %','Участие ИИ в 2026 году, %'),1,95,1,localText('Share of research tasks','Доля операций исследователя')],
 ['learning',localText('Growth in automation odds, %','Рост шансов автоматизации, %'),0,45,1,localText('Annual rate before feedback adjustments','Годовой параметр до поправок на обратную связь')],
 ['quality',localText('Agent reliability, %','Надёжность агентов, %'),10,100,1,localText('Assumed share of successful tasks','Условная доля успешных задач')],
 ['parallel',localText('Parallel agents','Параллельные агенты'),1,24,1,localText('Impact depends on reliability','Вклад ограничен надёжностью')],
 ['power',localText('Effective computing growth, % per year','Эффективные вычисления, % в год'),-10,30,1,localText('Chips, memory, software and energy costs','Чипы, память, ПО и стоимость энергии')],
 ['finance',localText('Funding growth, % per year','Финансирование, % в год'),-20,30,1,localText('Includes sanctions, grants and subsidies','В том числе санкции, гранты и субсидии')],
 ['lab',localText('Fixed share of cycle time, %','Несокращаемая часть цикла, %'),5,90,1,localText('Physical testing, cooling and capacity rollout','Физические испытания, охлаждение и ввод мощностей')],
 ['threshold',localText('Cycle speed threshold, ×','Порог скорости, ×'),1.1,6,.1,localText('Used for the signal on the fourth chart','Для условного сигнала на четвёртом графике')],
 ['shock',localText('One-time change in resources, %','Разовое изменение ресурсов, %'),-75,200,5,localText('For example, an algorithm breakthrough or supply disruption. Set to zero to disable','Например, прорыв в алгоритмах или срыв поставок. Ноль выключает событие')],
 ['when',localText('Year of change','Год изменения'),2027,2040,1,localText('Choose a year to test','Выбирается для эксперимента')]
 ]
 function settings(){
  dialog(localText('<h2>Edit assumptions</h2><p>These assumptions affect all four charts. Applying them saves a snapshot and recalculates the current model using the latest feed.</p><form id="settings"><label class="control">Assumed lead for internal models<select name="lead">','<h2>Настроить сценарий</h2><p>Все параметры ниже — допущения. Изменения пересчитывают все четыре графика. Сохранение снимка создаст новый текущий расчёт с актуальной лентой.</p><form id="settings"><label class="control">Опережение закрытых моделей<select name="lead">')+[0,3,6,12].map(v=>opt(v,v?v+localText(' mo.',' мес.'):localText('None','Нет'),c.lead)).join('')+'</select></label>'+knobs.map(([k,name,a,b,step,h])=>'<label class="control"><span>'+name+'<small>'+h+' · '+a+'…'+b+'</small></span><input type="number" required name="'+k+'" min="'+a+'" max="'+b+'" step="'+step+'" value="'+c[k]+'"></label>').join('')+localText('<h3>Field weights</h3><small>Enter a weight from 1 to 100 for each field. The model normalizes the total to 100%.</small>','<h3>Веса направлений</h3><small>Задайте от 1 до 100 для каждого направления. Сумма автоматически приводится к 100 %.</small>')+m.names.map((s,i)=>'<label class="control">'+s+'<input type="number" required min="1" max="100" name="w'+i+'" value="'+c.weights[i]+'"></label>').join('')+localText('<div class="row sticky"><button class="btn">Apply</button><button type="button" class="action" id="restore">Reset</button></div></form>','<div class="row sticky"><button class="btn">Применить</button><button type="button" class="action" id="restore">Сбросить</button></div></form>'))
  $('#settings').onsubmit=e=>{
   e.preventDefault();const data=new FormData(e.target),next={...c,weights:m.names.map((_,i)=>+data.get('w'+i)),lead:+data.get('lead')}
   for(const [k] of knobs)next[k]=+data.get(k)
   $('#modal').close();change(next)
  }
  $('#restore').onclick=()=>{$('#modal').close();change(base)}
 }
 $('#tune').onclick=settings
 $('#audit').onclick=()=>{
  const results=m.backtest(db,c)
  dialog(localText('<h2>Historical backtest</h2><p>Mean absolute error in index points. Lower values indicate more accurate growth estimates.</p>','<h2>Проверка на прошлых годах</h2><p>Средняя абсолютная ошибка в пунктах индекса. Чем меньше, тем точнее получилось оценить прирост.</p>')+table([localText('Years ahead','Лет вперёд'),localText('Tests','Тестов'),localText('5-year mean','Среднее за 5 лет'),localText('Last rate','Последний темп'),localText('Orbita','Орбита')],results.map(r=>[r.h,r.n,...[r.mae,r.last,r.model].map(v=>num(v,2))]))+localText('<p>For each starting year from 2015 onward, we used observations up to that year and compared predicted growth with later changes through 2026. Column three carries forward the five-year average increase. Column four uses the last annual increase.</p><p>Orbita applies current baseline assumptions at each starting point, excluding the feed and the one-time event. Weights, publication selection and the 2026 reference value are known in hindsight. Test windows overlap. No independent 14-year test is available.</p>','<p>Каждый год с 2015-го до последней доступной точки мы брали только накопленный к тому году ряд и сравнивали прогноз с последующим изменением до 2026 года. В третьем столбце сохраняется средний прирост за пять лет, в четвёртом — последний годовой прирост.</p><p>Для «Орбиты» на каждом старте применяются текущие параметры базового сценария без ленты и разового события. Проверка условная. Веса, набор публикаций и нормировка 2026 года известны заранее. Интервалы пересекаются. Независимой проверки на 14 лет нет.</p>'))
 }
 $('#weights').onclick=()=>{
  const year=Math.min(picked,2026),r=model.hist[year-2010],w=c.weights
  dialog(localText('<h2>Field contributions</h2><p>Contribution to growth in ','<h2>Вклад направлений</h2><p>Вклад в годовой прирост за ')+year+localText(' and to the cumulative index through 2026. The 2010 row represents the starting level.</p>',' год и в накопленный индекс к 2026 году. Для 2010 года показан стартовый уровень.</p>')+table([localText('Field','Направление'),localText('Weight, %','Вес, %'),String(year),localText('Total pts','Всего, п.')],m.names.map((s,i)=>[s,num(100*w[i]/m.total(w)),num(r.contributions[i],2),num(m.total(model.hist.map(v=>v.contributions[i])),2)]))+localText('<p>Weights set priorities. Contributions also depend on the number and scores of papers. The original selection has no separate results for memory and continual learning, so this field uses publication counts alone.</p><button class="btn" id="editW">Edit weights</button>','<p>Веса задают приоритет. Вклад также зависит от количества работ и их оценок. Для памяти и непрерывного обучения в исходной подборке нет отдельных результатов, доступна только статистика публикаций.</p><button class="btn" id="editW">Изменить веса</button>'))
  $('#editW').onclick=settings
 }
 function method(){
  dialog(localText('<h2>How Orbita 2.0 works</h2><p>Orbita models global research activity and selected AI achievements. Its index does not measure IQ, proximity to human intelligence or the probability of a singularity.</p>','<h2>Как устроена «Орбита 2.0»</h2><p>Авторская модель мировой исследовательской активности и отдельных достижений ИИ. Шкала не измеряет IQ, долю пути к человеческому интеллекту или вероятность сингулярности.</p>')+
   localText('<h3>History · 2010–2026</h3><p>80 points come from 136 selected results. Each original score from 0 to 100 is multiplied by the field weight and by (0.5 + validation score / 10). Validation scores range from 0 to 5. Work before 2010 forms the starting value.</p>','<h3>История · 2010–2026</h3><p>80 пунктов распределены между 136 результатами из прежней подборки. Для каждой работы берём её исходную оценку от 0 до 100, умножаем на вес темы и на (0,5 + оценка проверки / 10). Оценка проверки — от 0 до 5. Работы до 2010 года образуют начальную оценку.</p>')+
   localText('<p>The other 20 points reflect each field’s weight multiplied by ln(1 + annual article count). OpenAlex title queries cover 2010 through December 24, 2026, excluding articles marked as retracted. A paper can match several fields. The two components are normalized separately and add up to 100 in 2026.</p>','<p>Ещё 20 пунктов распределены пропорционально весу темы и ln(1 + число статей за год). Источник — OpenAlex, поиск по заголовкам статей с 2010 года по 24 декабря 2026 года, с исключением отозванных по метке каталога. Статья может подходить нескольким темам. Суммы внутри обоих блоков нормируются отдельно. Итог накапливается до 100 в 2026 году.</p>')+
   localText('<p>The 80/20 split and weights are modeling choices. The selection of studies, search language and incomplete 2026 data affect the historical series. It increases by design. Refresh updates the feed and scenarios while keeping the historical dataset fixed.</p>','<p>Доли 80/20 и веса выбраны автором. История зависит от состава подборки, языка запросов и неполноты 2026 года. Историческая серия по построению растёт. Кнопка обновления меняет ленту и сценарии. Историческая база фиксирована.</p>')+
   localText('<h3>Scenarios · 2027–2040</h3><p>The model multiplies the 2026 increase by relative cycle speed, an event adjustment and a scenario factor. Shading shows scenario variation and carries no statistical confidence level. The two outer scenarios adjust the learning rate by ±7.5 percentage points, compute growth by ±3.5 points and the fixed share of cycle time by ∓12 points. They multiply the annual increase by exp(±0.16).</p>','<h3>Сценарии · 2027–2040</h3><p>Прирост 2026 года умножается на относительную скорость исследовательского цикла, поправку на события и коэффициент сценария. Заливка между крайними вариантами не является доверительным интервалом. Для крайних вариантов темп обучения изменяется на ±7,5 п. п., рост вычислений на ±3,5 п. п., несокращаемая часть цикла на ∓12 п. п. и прирост умножается на exp(±0,16).</p>')+
   localText('<p>A research cycle includes a fixed share and tasks that can speed up with more computing, funding and parallel agents. Speed is the inverse of time. The odds of automation, a / (1 − a), depend on reliability and the logarithm of the previous cycle speed. Memory, software, collaboration and automation reinforce this feedback.</p>','<p>Время цикла складывается из несокращаемой доли и работы, которую ускоряют доступные вычисления, финансирование и параллельные агенты. Скорость равна обратному времени. Шансы автоматизации доли a, равные a / (1 − a), растут с учётом надёжности и логарифма скорости предыдущего цикла. Память, ПО, коллективная работа и автоматизация усиливают эту связь.</p>')+
   localText('<p>The starting assumption of 14% draws on ','<p>Стартовые 14 % — пример по ')+link('https://www.anthropic.com/research/ai-changing-ai-research',localText('research by Anthropic','материалам Anthropic'))+localText(' at one lab. It approximates a share of tasks. It cannot establish the worldwide share of discoveries. ',' об одной лаборатории. Это условный ориентир для операций, а не измеренная мировая доля открытий. ')+link('https://openai.com/index/research-acceleration-jagged-frontier/',localText('The OpenAI report','Отчёт OpenAI'))+localText(' on individual internal models cannot establish a universal lead. The dotted orange line shifts the baseline forward by the chosen number of months using linear interpolation. It leaves the overall index unchanged.</p>',' об отдельных внутренних моделях не позволяет установить общее опережение. Пунктир переносит базовый индекс вперёд на выбранное число месяцев с линейной интерполяцией. Он не увеличивает общий балл.</p>')+
   localText('<h3>Updates and review</h3><p>19 search channels cover a subset of public material from the past 30 days, mostly in English. Regional Google News queries match locations or companies in headlines and source names. Results may include omissions, duplicates and errors. If OpenAlex is unavailable, the app searches Crossref. Failed requests retain previous results when available. This browser stores your bookmarks, settings and snapshots locally.</p>','<h3>Обновление и проверка</h3><p>19 поисковых каналов, в основном на английском языке. Поиск охватывает часть открытых материалов за 30 дней. Региональные запросы в Google News фильтруются по названию страны, города или компании в заголовке и названии источника. Возможны пропуски, повторы и ошибки. Если OpenAlex не отвечает, выполняется отдельный поиск Crossref. При сбое сохраняются последние доступные данные. Закладки, параметры и снимки хранятся только в этом браузере.</p>')+
   localText('<p>Reading priority ranges from 0 to 100 and considers source type, validation, comparisons, numbers, scope, openness and citations. For policy, it considers the source, mechanism, sector, amounts and decision stage. Each card includes a breakdown.</p>','<p>Приоритет чтения от 0 до 100 учитывает тип источника, указания на проверку, сравнения, числа, охват, доступность материалов и цитирования. Для политики важны источник, механизм, отрасль, суммы и стадия решения. У каждой карточки своя разбивка.</p>')+
   localText('<p>A separate rule-based estimate of impact uses the headline and abstract. News coverage, proposals, ambiguous reports and preprints normally receive a neutral rating. A failed replication can lower the forecast. A lack of improvement adds no points. Matching checks DOIs, links and titles, but may miss separate retraction notices.</p>','<p>Направление влияния определяется отдельно по признакам в заголовке и аннотации. Это предварительная эвристика. СМИ, проекты, неоднозначные сообщения и препринты по умолчанию нейтральны. Неудачная репликация может снизить прогноз, отсутствие улучшения само по себе баллов не добавляет. Повторы сверяются по DOI, ссылке и названию. Связь с отдельным уведомлением об отзыве не всегда распознаётся.</p>')+
   localText('<p>Signal = direction × priority / 100 × coefficient × exp(−age in days / 30). Coefficients are 0.8 for research, 1.4 for reported successful replication, 0.55 for official announcements and 1 for rules or manual ratings. Within each field the model applies tanh(sum / 3), then takes separate weighted averages for research and policy. Signals fall by a factor of e over three years. These assumptions do not establish causation.</p>','<p>Сигнал равен знаку × приоритету / 100 × коэффициенту × exp(−возраст в днях / 30). Коэффициент равен 0,8 для исследований, 1,4 для заявленной успешной репликации, 0,55 для официального сообщения, 1 для правила или ручного решения. Для каждой темы применяем tanh(сумма / 3) и берём взвешенное среднее отдельно по науке и политике. Сигналы затухают в e раз за три года. Эти параметры сценарные, они не доказывают причинную связь.</p>')+
   localText('<details><summary>OpenAlex queries by field</summary>','<details><summary>Запросы OpenAlex по темам</summary>')+db.qs.map((q,i)=>'<p><b>'+m.names[i]+'</b><br>'+E(q)+'</p>').join('')+'</details>')
 }
 $('#method').onclick=method
 function reviewBox(r){
  const t=reviewed(r)
  return '<h3>'+E(m.names[r.field])+'</h3><p><b>'+E(t.label)+'</b> · '+E(t.reason)+'</p>'+(r.sample||r.withdrawn?'':localText('<small>Impact on scenarios for feed items from the past 30 days</small><div class="options">','<small>Влияние на сценарии для материалов в ленте за 30 дней</small><div class="options">')+[localText('Auto','Авто'),localText('Positive','Плюс'),localText('Exclude','Исключить'),localText('Negative','Минус')].map((label,i)=>{const v=['auto',1,0,-1][i];return '<button data-review="'+v+'" aria-pressed="'+((review[identity(r)]??'auto')===v)+'">'+label+'</button>'}).join('')+'</div>')
 }
 $('#impact').onclick=()=>{
  const no=end(zero),sci=end({science:sig.science,political:0}),both=end(sig)
  const list=past?past.events:sig.inputs.map(({r,m})=>[r.title,r.link,m,r.field,r.policy])
  dialog(localText('<h2>Change by 2040</h2>','<h2>Изменение к 2040 году</h2>')+table([localText('Calculation','Расчёт'),localText('Index','Индекс'),localText('Change','Изменение')],[[localText('Without feed','Без ленты'),num(no,2),'—'],[localText('Add research','Добавлена наука'),num(sci,2),signed(sci-no)],[localText('Then add policy','Затем политика'),num(both,2),signed(both-sci)]])+localText('<p>Net change ','<p>Итоговое изменение ')+signed(delta)+localText(' pts. Contributions depend on the order of inclusion. ',' п. Вклад зависит от порядка включения. ')+(c.live?'':localText('Feed impact is off. ','Влияние ленты выключено. '))+localText('The values below are signals before weighting. They use a different scale from index points.</p>','Ниже указаны сигналы до взвешивания. Они не равны пунктам индекса.</p>')+(list.length?list.map(([title,url,v,field,policy],i)=>'<div class="entry"><small>'+(policy?localText('Policy','Политика'):localText('Research','Наука'))+' · '+m.names[field]+' · '+signed(v,3)+'</small>'+(past?link(url,title):'<button style="text-align:left" data-sourceidx="'+i+'">'+E(title)+'</button>')+'</div>').join(''):localText('<p>No qualifying events. Check the sources in the research and policy feeds.</p>','<p>Подходящих событий нет. Проверьте статус источников в лентах исследований и политики.</p>'))+(past&&past.count>100?localText('<p>The snapshot stores the first 100 titles. Totals include all events.</p>','<p>В снимке сохранены первые 100 названий. В суммах учтены все события.</p>'):''))
 }
 $('#log').onclick=()=>{
  const legacy=get('versions',[])
  dialog(localText('<h2>Update history</h2><p>This browser keeps up to 16 recent snapshots. Each opens with its original settings and signals.</p><button id="currentView" class="btn">Current model</button>','<h2>История обновлений</h2><p>До 16 последних снимков в этом браузере. Снимок открывается с прежними параметрами и сигналами.</p><button id="currentView" class="btn">Текущий расчёт</button>')+versions.map((v,i)=>'<button class="entry" data-snap="'+i+'"><b>'+ts(v.at)+' · '+num(m.simulate(db,v.config,v).paths[1].at(-1).level)+localText(' pts</b><small>2040 index · channels ',' п.</b><small>Индекс 2040 · каналов ')+v.channels+localText(' · events ',' · событий ')+v.count+localText(' · feed ',' · лента ')+(v.config.live?localText('on','вкл.'):localText('off','выкл.'))+'</small></button>').join('')+(!versions.length?localText('<p>A snapshot appears after you refresh or change settings.</p>','<p>Снимок появится после обновления или изменения настроек.</p>'):'')+(legacy.length?localText('<details><summary>Version 1.0 archive</summary><p>The two versions use different scales.</p>','<details><summary>Архив версии 1.0</summary><p>Шкалы двух версий различаются.</p>')+legacy.map(v=>'<p>'+ts(v.at)+localText(' · adjustment ',' · поправка ')+E(v.rate)+' %</p>').join('')+'</details>':''))
  $('#currentView').onclick=()=>{past=null;$('#modal').close();render()}
 }
 const collections=[localText('Original selection','Исходная подборка'),'OpenAlex',localText('Retraction or notice','Отзыв или уведомление'),localText('Validation mentioned','Упоминание проверки'),localText('Possible null result','Возможный нулевой результат')]
 $('#archive').onclick=async()=>{
  dialog(localText('<h2>Research catalog</h2><p>The index uses scores from the original selection and publication counts. Additional records let you check coverage. Europe PMC collections use keyword searches and require review.</p><select class="wide" id="cat" aria-label="Collection">','<h2>Каталог работ</h2><p>В индекс входят оценки исходной подборки и объёмы публикаций. Остальные записи даны для проверки охвата. Подборки Europe PMC отобраны по ключевым словам, выводы требуют проверки.</p><select class="wide" id="cat" aria-label="Коллекция">')+collections.map((t,i)=>opt(i,t,0)).join('')+localText('</select><div class="options"><select class="wide" id="subject" aria-label="Field">','</select><div class="options"><select class="wide" id="subject" aria-label="Тема">')+opt(-1,localText('All fields','Все темы'),-1)+m.names.map((t,i)=>opt(i,t,-1)).join('')+localText('</select><input type="search" class="wide" placeholder="Title or year" id="find" aria-label="Title or year"></div><div id="shelf"></div>','</select><input type="search" class="wide" placeholder="Название или год" id="find" aria-label="Название или год"></div><div id="shelf"></div>'))
  const shelf=$('#shelf')
  let limit=35
  function fill(){
   const cat=+$('#cat').value,id=+$('#subject').value,q=$('#find').value.trim().toLowerCase()
   $('#subject').hidden=cat>1
   const rows=(cat?records||[]:db.legacy).filter(([yr,j,title,url,k])=>(!cat||cat===k)&&(cat>1||id===-1||id===j)&&(yr+' '+title.toLowerCase()).includes(q)).sort((a,b)=>b[0]-a[0])
   shelf.innerHTML=cat&&!records?localText('<p>Loading catalog…</p>','<p>Загрузка каталога…</p>'):localText('<small>Results ','<small>Найдено ')+rows.length+'</small>'+rows.slice(0,limit).map(([yr,j,t,url,val])=>'<div class="entry"><small>'+yr+' · '+(cat>1?'Europe PMC':m.names[j])+'</small>'+(cat?link(cat===1?'https://openalex.org/'+url:url,t):E(t)+localText('<small>Score ','<small>Оценка ')+url+localText('/100 · validation ','/100 · проверка ')+val+'/5</small>')+'</div>').join('')+(rows.length>limit?localText('<button class="action" id="nextWorks">Show more papers</button>','<button class="action" id="nextWorks">Ещё работы</button>'):'')
   if($('#nextWorks'))$('#nextWorks').onclick=()=>{limit+=35;fill()}
  }
  $('#cat').onchange=$('#subject').onchange=$('#find').oninput=()=>{limit=35;fill()};fill()
  if(!records)try{records=await(await fetch(demo?'./catalog.json':'/archive')).json();if(shelf.isConnected)fill()}catch{if(shelf.isConnected)shelf.insertAdjacentHTML('beforeend',localText('<p>The additional catalog is unavailable. Reopen it to retry.</p>','<p>Дополнительный каталог недоступен. Откройте его повторно.</p>'))}
 }
 document.addEventListener('click',e=>{
  const d=e.target.closest('button')?.dataset;if(!d)return
  if(d.snap!=null){past=versions[+d.snap];$('#modal').close();render()}
  if(d.sourceidx!=null)detail(sig.inputs[+d.sourceidx].r)
  if(d.review!=null&&opened){
   if(d.review==='auto')delete review[identity(opened)];else review[identity(opened)]=+d.review
   put('v2review',review);change(config);detail(opened)
  }
 })
 function reserveNote(){
 const channels=names.filter((_,i)=>interested(i)&&cache[i]?.backup&&!failed.includes(i))
 return channels.length?localText('Crossref fallback for OpenAlex (','Резервный поиск Crossref вместо OpenAlex (')+channels.join(', ')+'). ':''
 }
 function channels(){
 $('#channels').innerHTML=names.map((s,i)=>!interested(i)&&tab!==2?'':'<button class="channel" style="width:100%;text-align:left" data-channel="'+i+'" '+(!cache[i]||tab===2?'disabled':'')+'><span>'+(filterSource===i?'✓ ':'')+E(s)+'</span>'+(busy?'<span>…</span>':failed.includes(i)?'<span class="bad">'+(cache[i]?localText('cached','архив'):localText('failed','сбой'))+'</span>':cache[i]?'<span class="ok">'+cache[i].rows.length+'</span>':'<span>—</span>')+'</button>'+(cache[i]?'<small style="display:block;margin:-9px 0 7px">'+ts(cache[i].time)+(cache[i].backup?localText(' · Crossref fallback',' · резерв Crossref'):'')+'</small>':'')).join('')
 }
 function progress(){
 if(demo){
  $('#stamp').textContent=localText('Interactive demo · Archived data','Интерактивное демо · Архивные данные')
  $('#channels').parentElement.hidden=true
  return
 }
 $('#refresh').disabled=busy;$('#refresh').classList.toggle('busy',busy);$('#refresh').innerHTML=icon('update')+(busy?localText('Searching…','Поиск…'):localText('Refresh','Обновить'))
 const times=Object.keys(cache).filter(i=>interested(+i)).map(i=>cache[i].time)
 $('#stamp').textContent=busy?localText('Checked ','Проверено ')+done+localText(' of ',' из ')+names.length:tab===2?localText('On this device','На этом устройстве'):initial()?(tab===3?localText('Initial model','Исходный расчёт'):localText('Starter selection','Стартовая подборка')):times.length?localText('Latest data · ','Последние данные · ')+ts(Math.max(...times)):localText('No data yet','Пока нет данных')
 channels()
 }
 function reset(){n=10;filterSource=-1;$('#area').value='-1';$('#query').value='';$('#sort').value='score'}
 function render(){
 document.querySelectorAll('.tab').forEach(b=>{const i=+b.dataset.tab;b.classList.toggle('active',tab===i);b.setAttribute('aria-pressed',tab===i)})
 document.body.classList.toggle('chartOpen',tab===3)
 $('#chart').hidden=tab!==3
 if(tab===3){
  $('#heading').textContent=localText('Global AI progress','Развитие ИИ в мире')
  $('#sub').textContent=localText('12 fields · 2026 = 100 points','12 направлений · 2026 год = 100 пунктов')
  $('#msg').textContent=(failed.length?localText('Unavailable sources — ','Не ответили ')+failed.map(i=>names[i]).join(', ')+'. ':'')+(storageError?localText('This browser could not save the update.','Браузер не сохранил обновление.'):'')
  progress();plotState();return
 }
 $('#heading').textContent=[localText('Scientific discoveries','Научные открытия'),localText('Science policy','Политика и наука'),localText('Saved','Сохранённые')][tab]
 $('#sub').textContent=[localText('AI research and its impact on science','Исследования ИИ и их значение для науки'),localText('Technology access, grants and regulation','Доступ к технологиям, гранты и регулирование'),localText('Papers and policy decisions you bookmarked','Работы и решения, которые вы отметили')][tab]
 $('#results h2').textContent=[localText('Research feed','Лента исследований'),localText('Policies and initiatives','Решения и инициативы'),localText('My bookmarks','Мои закладки')][tab]
 progress()
 let warnings=reserveNote()?[reserveNote()]:[]
 if(tried&&tab!==2&&failed.some(interested))warnings.push(localText('Unavailable sources — ','Не ответили ')+failed.filter(interested).map(i=>names[i]).join(', ')+localText('. Previous results appear where available.','. Для них показаны прошлые данные, если они есть.'))
 if(initial()&&demo)warnings.push(localText('Example papers and policy records. Run the local app for live search.','Примеры исследований и решений. Свежие публикации доступны в локальной версии.'))
 if(initial()&&!demo)warnings.push(localText('This sample is from the archive. Select Refresh to search for recent publications.','Подборка из архива для знакомства. Нажмите «Обновить», чтобы проверить свежие публикации.'))
 if(storageError)warnings.push(localText('This browser could not save the data. It is available until you close the page.','Браузер не сохранил данные. Они доступны до закрытия страницы.'))
 if(filterSource>=0)warnings.push(localText('Source — ','Источник — ')+names[filterSource]+'.')
 $('#msg').innerHTML=E(warnings.join(' '))+(filterSource>=0?localText(' <button class="action" data-reset>Reset</button>',' <button class="action" data-reset>Сбросить</button>'):'')
 const q=$('#query').value.toLowerCase().trim(),a=+$('#area').value,sort=$('#sort').value
 const available=(initial()?rank(samples.filter(r=>r.policy===!!tab)):tab===2?rank(saved):filterSource>=0?rank(cache[filterSource]?.rows||[]):list()).filter(r=>(sort!=='fresh'||r.fresh)&&[r.title,r.abstract,tr(r.kind),r.source,areas[r.area],r.effect,r.doi].join(' ').toLowerCase().includes(q))
 let counts=areas.map((name,index)=>({name,index,total:available.filter(r=>r.area===index).length})).filter(r=>r.total).sort((a,b)=>b.total-a.total)
 $('#groups').innerHTML=counts.map(({name,index,total})=>'<button class="group" aria-pressed="'+(a===index)+'" data-area="'+index+'"><span class="row"><span>'+name+'</span><b>'+total+'</b></span><span class="bar"><i style="background:'+colors[index]+';width:'+total*100/available.length+'%"></i></span></button>').join('')||localText('<small>No results</small>','<small>Нет результатов</small>')
 visible=available.filter(r=>a===-1||a===r.area)
 if(sort==='date')visible.sort((a,b)=>b.day.localeCompare(a.day))
 $('#count').textContent=localText('Results ','Найдено ')+visible.length
 $('#feed').innerHTML=visible.slice(0,n).map((r,i)=>'<article><div class="meta">'+tag(r)+'<time>'+day(r.day)+'</time>'+(r.fresh&&!r.sample&&tab!==2?localText('<b class="ok">New</b>','<b class="ok">Новое</b>'):'')+'</div><button class="bookmark '+(showSaved(r.link)?'on':'')+'" aria-label="'+(showSaved(r.link)?localText('Remove bookmark','Убрать из закладок'):localText('Bookmark','В закладки'))+'" data-save="'+i+'">'+icon('mark')+'</button><button class="story" data-detail="'+i+'"><span class="copy"><span class="headline">'+E(r.title)+'</span><span class="desc">'+E(r.sample?r.abstract:r.policy?r.effect+'. '+r.note:r.abstract||r.note)+'</span></span>'+score(r)+'</button><div class="status">'+E(reviewed(r).label)+' · '+E(m.names[r.field])+'</div><div class="row foot"><span class="source">'+E(r.source)+(r.backup?localText(' · Crossref fallback',' · резерв Crossref'):r.cached?localText(' · cached',' · архив'):'')+' · '+E(tr(r.kind))+'</span><button class="action" data-detail="'+i+localText('">Score breakdown</button></div></article>','">Разбор оценки</button></div></article>')).join('')||'<div class="panel empty"><p>'+(different()?localText('No results match your filters.','Нет совпадений с фильтрами.'):tab===2?localText('Use the bookmark icon on a research or policy card.','Нажмите на закладку в карточке исследования или решения.'):localText('The sources returned no relevant records.','Источники не вернули подходящих записей.'))+'</p>'+(different()?localText('<button class="action" data-reset>Clear filters</button>','<button class="action" data-reset>Сбросить фильтры</button>'):localText('<button class="action" data-tab="0">Explore research</button>','<button class="action" data-tab="0">К исследованиям</button>'))+'</div>'
 $('#more').hidden=visible.length<=n
 }
 function dialog(s){
 $('#body').innerHTML=s
 if(!$('#modal').open)$('#modal').showModal()
 $('#modal').scrollTop=0
 }
 function detail(r){
 opened=r
 const related=rank(names.flatMap((_,i)=>cache[i]?.rows||[]).concat(samples)).filter(v=>v.policy!==r.policy&&v.area===r.area).slice(0,3)
 const connections=related.length?'<h3>'+(r.policy?localText('Research in this field','Исследования в этой области'):localText('Policy decisions in this field','Политические решения в этой области'))+localText('</h3><small>A shared topic does not establish an effect on a specific study.</small>','</h3><small>Совпадение темы не доказывает влияние на конкретную работу.</small>')+related.map(v=>'<p><a href="'+E(v.link)+'" target="_blank" rel="noopener noreferrer">'+E(v.title)+'</a><br><small>'+E(v.source)+' · '+day(v.day)+(v.sample?localText(' · cached',' · архив'):'')+'</small></p>').join(''):''
 const url=/^https:\/\//i.test(r.link)?r.link:'#'
 dialog(tag(r)+'<h2>'+E(r.title)+'</h2>'+reviewBox(r)+'<small>'+E(r.source)+' · '+day(r.day)+' · '+E(tr(r.kind))+'</small><p>'+E(r.abstract||localText('The source provided only a title. This score is preliminary.','Источник предоставил только заголовок. Оценка предварительная.'))+'</p><div class="row"><h3>'+(r.policy?localText('Impact review priority','Приоритет для проверки влияния'):localText('Reading priority','Приоритет для чтения'))+'</h3>'+score(r)+'</div><p>'+E((r.effect?r.effect+'. ':'')+r.note)+'</p>'+r.parts.map(p=>'<div class="row point"><span>'+p.label+'</span><b>'+p.value+' / '+p.limit+'</b></div>').join('')+'<p class="muted">'+(r.sample?localText('Archived item. The score uses a summary and previously recorded indicators. ','Архивная карточка. Использованы краткое описание и отмеченные при подготовке признаки. '):localText('Search source — ','Источник поиска — ')+E(r.backup?localText('Crossref (fallback)','Crossref (резерв)'):r.cached?localText('OpenAlex (cached)','OpenAlex (архив)'):names[r.i])+'. '+(r.refs!=null?localText('Citations in the catalog — ','Цитирований по данным каталога — ')+E(r.refs)+'. ':''))+(r.policy?localText('Information reflects the announcement date. Check the current text and scope of the measure.','Сведения относятся к дате сообщения. Проверьте актуальную редакцию и охват меры.'):localText('Missing data earns no points. The full text has not been reviewed.','Отсутствующие сведения не дают баллов. Проверка полного текста не проводилась.'))+'</p><div class="row"><a class="btn" href="'+E(url)+localText('" target="_blank" rel="noopener noreferrer">View source</a><button class="action" data-current>','" target="_blank" rel="noopener noreferrer">Открыть источник</a><button class="action" data-current>')+(showSaved(r.link)?localText('Remove','Убрать'):localText('Save','Сохранить'))+'</button></div>'+connections)
 }
 function toggle(r){
 saved=showSaved(r.link)?saved.filter(t=>t.link!==r.link):[clean(r),...saved];put('saved',saved);render()
 }
 async function refresh(){
 if(busy)return
 busy=true;done=0;progress();const next={...cache},errors=[]
 async function one(i){
 try{
 let rows
 try{const res=await fetch('/feed/'+i,{cache:'no-store',signal:AbortSignal.timeout(i===3||i===15?35000:i===2||i===16?30000:20000)});if(!res.ok)throw Error();rows=await res.json();if(!Array.isArray(rows))throw Error()}
 catch{rows=await load(i,true)}
 const seen=new Set((cache[i]?.rows||[]).map(r=>r.link))
 const backup=!!rows[0]?.backup
 const keep=backup?(cache[i]?.rows||[]).filter(r=>!r.backup&&Date.parse(r.day)>=Date.parse(new Date().toISOString().slice(0,10))-30*86400000).map(r=>({...r,fresh:false,cached:true})):[]
 const incoming=rows.filter(analyze).map(r=>({...r,fresh:!seen.has(r.link)}))
 next[i]={time:Date.now(),backup,rows:incoming.concat(keep)}
 }catch{errors.push(i)}
 finally{done++;progress()}
 }
 const requests=names.map((_,i)=>i).filter(i=>![1,3,15].includes(i))
 let cursor=0
 // OpenAlex fallbacks also use Crossref. Avoid concurrent requests to that catalogue.
 await Promise.all([...(Array.from({length:6},async()=>{while(cursor<requests.length)await one(requests[cursor++])})),(async()=>{for(const i of [1,3,15])await one(i)})()])
 for(let i of errors)if(next[i])next[i].rows.forEach(r=>r.fresh=false)
 cache=next;failed=errors;tried=true;put('data',cache);put('failed',failed);put('tried',true)

 if(errors.length<names.length){past=null;saveVersion()}
 busy=false;filterSource=-1;n=10;render()
 }
 if(!demo)$('#refresh').onclick=refresh
 $('#how').onclick=method
 document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;const d=b.dataset
 if(d.tab!=null){tab=+d.tab;reset();render()}
 if(d.detail!=null)detail(visible[d.detail])
 if(d.save!=null)toggle(visible[d.save])
 if('current'in d){toggle(opened);detail(opened)}
 if('reset'in d){reset();render()}
 if(d.area!=null){$('#area').value=$('#area').value===d.area?'-1':d.area;n=10;render()}
 if(d.channel!=null){filterSource=filterSource===+d.channel?-1:+d.channel;$('#area').value='-1';render();$('#results').scrollIntoView()}
 })
 $('#more').onclick=()=>{n+=10;render()}
 $('.close').onclick=()=>$('#modal').close()
 $('#query').oninput=$('#area').onchange=$('#sort').onchange=()=>{n=10;render()}
 render()
}
const page=en=>html(en).replace('</body>',()=>'<script>('+app.toString()+')(('+api.toString()+')(),('+engine.toString()+')(),'+JSON.stringify(samples)+','+chartModel.toString()+','+JSON.stringify(db).replace(/</g,'\\u003c')+')</script></body>')
const pages={en:page(true),ru:page(false)}
import archive from '../docs/catalog.json' with {type:'json'}
export {chartModel,db}

const memo=new Map()
export default {async fetch(request){
 const path=new URL(request.url).pathname
 if(path==='/')return new Response(new URL(request.url).searchParams.get('lang')==='ru'?pages.ru:pages.en,{headers:{'content-type':'text/html;charset=utf-8','cache-control':'no-store','referrer-policy':'no-referrer'}})
 if(path==='/archive')return Response.json(archive)
 if(/^\/feed\/\d{1,2}$/.test(path)&&Number(path.split('/').pop())<api().names.length){
 const i=+path.split('/').pop()
 try{
 let entry=memo.get(i)
 if(!entry||Date.now()-entry.at>60000){entry={at:Date.now(),job:api().load(i)};memo.set(i,entry)}
 return Response.json(await entry.job,{headers:{'cache-control':'no-store'}})
 }catch{memo.delete(i);return Response.json({error:'Источник недоступен'},{status:502})}
 }
 return new Response('Not found',{status:404})
}}
