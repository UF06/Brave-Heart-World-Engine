// Avoid formula execution when untrusted provider text is opened by spreadsheet software.
export function csvCell(v){let s=String(v??'');if(typeof v==='string'&&/^(?:\s*[=+\-@]|[\t\r\n])/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"';}
