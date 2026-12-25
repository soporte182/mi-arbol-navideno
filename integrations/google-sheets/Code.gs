// Install in the private, spreadsheet-bound Apps Script project, never as a public web app.
const BOSQUE_API = 'https://bosque-de-luz-navidad.soporte506107.chatgpt.site/api/admin/export';

function onOpen() {
  SpreadsheetApp.getUi().createMenu('Bosque de Luz')
    .addItem('Actualizar ahora', 'sincronizarBosque')
    .addItem('Activar sincronización cada 5 min', 'activarSync')
    .addItem('Pausar sincronización', 'detenerSync').addToUi();
}

function fetchBosque_(kind, token) {
  const rows = [];
  let offset = 0;
  do {
    const res = UrlFetchApp.fetch(BOSQUE_API+'?kind='+kind+'&offset='+offset, {
      headers:{Authorization:'Bearer '+token}, muteHttpExceptions:true, followRedirects:false
    });
    if(res.getResponseCode()!==200) throw new Error('Exportación rechazada: HTTP '+res.getResponseCode());
    const data=JSON.parse(res.getContentText());
    if(!Array.isArray(data.rows)) throw new Error('Respuesta inesperada.');
    rows.push(...data.rows);
    offset=data.next;
  } while(offset!==null);
  return rows;
}

// A leading apostrophe forces literal text: no user-written formulas.
function literal_(value) { return value==null?'':"'"+String(value); }
function fecha_(ms) { return Utilities.formatDate(new Date(Number(ms)), 'America/Bogota','yyyy-MM-dd HH:mm:ss'); }

function tabla_(ss, name, headers, rows, widths) {
  const sh=ss.getSheetByName(name)||ss.insertSheet(name);
  if(sh.getLastRow()>0 && sh.getRange(1,1,1,headers.length).getDisplayValues()[0].join('|')!==headers.join('|'))
    throw new Error('La pestaña '+name+' tiene información ajena a Bosque de Luz.');
  if(sh.getMaxRows()<rows.length+1) sh.insertRowsAfter(sh.getMaxRows(),rows.length+1-sh.getMaxRows());
  sh.getRange(1,1,1,headers.length).setValues([headers]).setBackground('#773d46').setFontColor('#ffffff').setFontWeight('bold').setWrap(true);
  const oldRows=sh.getLastRow();
  if(rows.length) sh.getRange(2,1,rows.length,headers.length).setNumberFormat('@').setValues(rows).setVerticalAlignment('top').setWrap(true);
  if(oldRows>rows.length+1) sh.getRange(rows.length+2,1,oldRows-rows.length-1,headers.length).clearContent();
  sh.setFrozenRows(1);
  sh.setRowHeight(1,34);
  widths.forEach((w,i)=>sh.setColumnWidth(i+1,w));
}

function sincronizarBosque() {
  const lock=LockService.getScriptLock();
  if(!lock.tryLock(5000)) return;
  try {
    const token=ScriptApp.getIdentityToken();
    if(!token) throw new Error('Autoriza la identificación de Google.');
    const trees=fetchBosque_('trees',token), gifts=fetchBosque_('gifts',token);
    const ss=SpreadsheetApp.getActiveSpreadsheet();
    if(!ss) throw new Error('No hay hoja vinculada.');
    tabla_(ss,'Árboles',['ID árbol','Nombre','Decoración','Creado (Bogotá)','Apertura (Bogotá)','Regalos'],trees.map(t=>[literal_(t.id),literal_(t.name),literal_(t.theme),fecha_(t.created_at),fecha_(t.unlock_at),Number(t.gifts)]),[170,220,140,165,165,85]);
    tabla_(ss,'Regalos',['ID regalo','ID árbol','Árbol','Remitente','Carta','Envoltorio','Recibido (Bogotá)','Apertura (Bogotá)','Privacidad'],gifts.map(g=>[literal_(g.id),literal_(g.tree_id),literal_(g.tree_name),literal_(g.sender),literal_(g.message),literal_(g.wrap),fecha_(g.created_at),fecha_(g.unlock_at),g.admin_export===1?'Autorizado':'Contenido reservado al titular']),[170,170,200,180,430,120,165,165,235]);
    tabla_(ss,'Sincronización',['Actualizado (Bogotá)','Árboles','Regalos','Estado'],[[fecha_(Date.now()),trees.length,gifts.length,'Actualizado; D1 es la fuente principal.']],[180,100,100,320]);
    SpreadsheetApp.flush();
    console.log('Sincronización correcta: '+trees.length+' árboles, '+gifts.length+' regalos.');
  } finally { lock.releaseLock(); }
}

function activarSync() {
  sincronizarBosque();
  detenerSync();
  ScriptApp.newTrigger('sincronizarBosque').timeBased().everyMinutes(5).create();
  console.log('Sincronización cada 5 minutos activada.');
}

function detenerSync() {
  ScriptApp.getProjectTriggers().filter(t=>t.getHandlerFunction()==='sincronizarBosque').forEach(t=>ScriptApp.deleteTrigger(t));
}
